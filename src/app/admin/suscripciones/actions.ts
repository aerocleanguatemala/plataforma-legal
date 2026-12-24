"use server";

import { refresh } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { auditLog, creditUses, db, payments, planAllowances, requestEvents, serviceCategories, serviceRequests, services, subscriptions } from "@/db";
import { isLitigationCategory } from "@/db/data/rubros";
import type { FormState } from "@/components/action-form";
import { requireRequestAccess } from "@/lib/access";
import { actorOf, requireStaffAction } from "@/lib/staff";
import { periodOf } from "@/lib/subscriptions/period";
import { recordPlanTransfer } from "@/lib/payments";
import { stopCharges } from "@/lib/subscriptions/cancel";
import { queueEmails } from "@/lib/email/send";
import { templates } from "@/lib/email/templates";
import { subscriptionPlans } from "@/db";

const done = (ok: string): FormState => ({ ok, nonce: Date.now() });

const TRANSITIONS = {
  activar: { from: ["solicitada"], to: "activa", ok: "Suscripción activada. El primer periodo empieza hoy." },
  pausar: { from: ["activa"], to: "pausada", ok: "Suscripción pausada: no se pueden usar créditos." },
  reanudar: { from: ["pausada"], to: "activa", ok: "Suscripción reanudada." },
  cancelar: { from: ["solicitada", "activa", "pausada"], to: "cancelada", ok: "Suscripción cancelada." },
} as const;

/** Cambia el estado de una suscripción (solo administradores). Con pago con tarjeta se activa sola al pagar; esto queda para casos manuales. */
export async function changeSubscription(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction({ adminOnly: true });
  const parsed = z
    .object({ id: z.uuid(), op: z.enum(["activar", "pausar", "reanudar", "cancelar"]), notes: z.string().trim().max(2000).optional().default("") })
    .safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: "Datos inválidos." };
  const { id, op, notes } = parsed.data;
  const t = TRANSITIONS[op];
  const [sub] = await db.select().from(subscriptions).where(eq(subscriptions.id, id)).limit(1);
  if (!sub) return { error: "La suscripción no existe." };
  if (!(t.from as readonly string[]).includes(sub.status)) return { error: `No se puede ${op} una suscripción ${sub.status}.` };

  const now = new Date();
  await db.transaction(async (tx) => {
    await tx
      .update(subscriptions)
      .set({
        status: t.to,
        startedAt: op === "activar" ? now : sub.startedAt,
        endedAt: op === "cancelar" ? now : null,
        ...(op === "cancelar" ? { cancelReview: false } : {}),
        notes: notes ? [sub.notes, notes].filter(Boolean).join("\n") : sub.notes,
        updatedAt: now,
      })
      .where(eq(subscriptions.id, id));
    await tx.insert(auditLog).values({ entity: "subscription", entityId: id, action: op, actor: actorOf(staff), data: { de: sub.status, a: t.to, notas: notes } });
  });
  if (op === "cancelar") {
    // Cancelar desde el panel también detiene los cobros en la pasarela, al momento.
    const stop = await stopCharges(id, "ahora");
    await db.insert(auditLog).values({ entity: "subscription", entityId: id, action: "cobros_detenidos", actor: actorOf(staff), data: { ok: stop.ok, nota: "note" in stop ? stop.note : null } });
    if (!stop.ok) {
      refresh();
      return { error: "El plan quedó cancelado, pero no se pudo detener el cobro en la pasarela. Hazlo a mano en Recurrente." };
    }
  }
  if (op === "activar") {
    const [plan] = await db.select({ name: subscriptionPlans.name }).from(subscriptionPlans).where(eq(subscriptionPlans.id, sub.planId)).limit(1);
    await queueEmails([{ kind: "plan_activado", to: sub.contactEmail, ...templates.planActivado({ name: sub.contactName, planName: plan?.name ?? "" }) }]).catch((e) =>
      console.error("aviso de plan activado", e),
    );
  }
  refresh();
  return done(t.ok);
}

/** Confirma que llegó la transferencia de un plan (solo administradores). La primera lo activa. */
export async function registerPlanTransfer(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction({ adminOnly: true });
  const parsed = z
    .object({ id: z.uuid(), period: z.enum(["mes", "año"]), receipt: z.string().trim().max(60).optional().default("") })
    .safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: "Datos inválidos." };
  const { id, period, receipt } = parsed.data;
  const r = await recordPlanTransfer(id, { period, receipt, actor: actorOf(staff) });
  if ("error" in r) return { error: r.error };
  refresh();
  return done("Pago registrado. Le avisamos al cliente por correo.");
}

/** Cubre una solicitud con un crédito del plan del cliente. Se bloquea la suscripción para no pasarse del saldo. */
export async function applyCredit(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction();
  const parsed = z.object({ requestId: z.uuid(), allowanceId: z.uuid() }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: "Elige el crédito." };
  await requireRequestAccess(staff, parsed.data.requestId);
  const { requestId, allowanceId } = parsed.data;

  const result = await db.transaction(async (tx) => {
    const [r] = await tx.select().from(serviceRequests).where(eq(serviceRequests.id, requestId)).limit(1);
    if (!r?.clientId) return "La solicitud no tiene cliente asociado.";
    const [sub] = await tx
      .select()
      .from(subscriptions)
      .where(and(eq(subscriptions.clientId, r.clientId), eq(subscriptions.status, "activa")))
      .for("update")
      .limit(1);
    if (!sub?.startedAt) return "El cliente no tiene una suscripción activa.";
    const [a] = await tx.select().from(planAllowances).where(and(eq(planAllowances.id, allowanceId), eq(planAllowances.planId, sub.planId))).limit(1);
    if (!a) return "Ese crédito no es del plan del cliente.";
    if (!a.serviceIds.includes(r.serviceId)) return "Ese crédito no cubre este servicio.";
    const [already] = await tx.select({ id: creditUses.id }).from(creditUses).where(eq(creditUses.requestId, requestId)).limit(1);
    if (already) return "Esta solicitud ya está cubierta por el plan.";
    // Pablo (21 dic 2026): el litigio del plan se usa solo después de 3 meses pagados, y la firma lo acepta
    // caso por caso (solo el personal de la firma puede cubrir una solicitud con el plan).
    const [plan] = await tx.select({ priceMonthly: subscriptionPlans.priceMonthly }).from(subscriptionPlans).where(eq(subscriptionPlans.id, sub.planId)).limit(1);
    const [cat] = await tx
      .select({ slug: serviceCategories.slug })
      .from(services)
      .innerJoin(serviceCategories, eq(serviceCategories.id, services.categoryId))
      .where(eq(services.id, r.serviceId))
      .limit(1);
    if (isLitigationCategory(cat?.slug)) {
      // Meses pagados = cobros del plan pagados en esta suscripción (un pago anual cuenta como 12).
      const pagados = await tx
        .select({ amount: payments.amountCents })
        .from(payments)
        .where(and(eq(payments.subscriptionId, sub.id), eq(payments.kind, "plan"), eq(payments.status, "pagado")));
      const mensual = plan?.priceMonthly ?? 0;
      const meses = pagados.reduce((n, p) => n + (mensual > 0 && p.amount >= mensual * 10 ? 12 : 1), 0);
      if (meses < 3) return `El litigio del plan se puede usar después de 3 meses pagados. Este cliente lleva ${meses}.`;
    }
    // Cupos anuales: se cuentan por cliente en los últimos 12 meses, con todas sus suscripciones, para que
    // cancelar y volver a contratar no reinicie el cupo.
    if (a.period === "año" && a.quantity != null) {
      const [{ n }] = await tx
        .select({ n: sql<number>`count(*)::int` })
        .from(creditUses)
        .innerJoin(subscriptions, eq(subscriptions.id, creditUses.subscriptionId))
        .innerJoin(planAllowances, eq(planAllowances.id, creditUses.allowanceId))
        .where(
          and(
            eq(subscriptions.clientId, sub.clientId),
            eq(planAllowances.period, "año"),
            sql`${planAllowances.serviceIds} ?| array(select jsonb_array_elements_text(${JSON.stringify(a.serviceIds)}::jsonb))`,
            sql`${creditUses.createdAt} > now() - interval '1 year'`,
          ),
        );
      if (n >= a.quantity) return `Ya se usaron los ${a.quantity} créditos de "${a.name}" de los últimos 12 meses.`;
    }
    const period = periodOf(sub.startedAt, a.period);
    if (a.quantity != null) {
      const [{ n }] = await tx
        .select({ n: sql<number>`count(*)::int` })
        .from(creditUses)
        .where(and(eq(creditUses.allowanceId, a.id), eq(creditUses.subscriptionId, sub.id), eq(creditUses.periodStart, period.start)));
      if (n >= a.quantity) return `Ya se usaron los ${a.quantity} créditos de "${a.name}" de este ${a.period === "año" ? "año" : "mes"}.`;
    }
    await tx.insert(creditUses).values({ subscriptionId: sub.id, allowanceId: a.id, requestId, periodStart: period.start, actor: actorOf(staff) });
    await tx.insert(requestEvents).values({ requestId, type: "credito_usado", actor: actorOf(staff), data: { credito: a.name } });
    return null;
  });
  if (result) return { error: result };
  refresh();
  return done("Cubierta por el plan del cliente.");
}

/** Devuelve el crédito (si se aplicó por error). */
export async function releaseCredit(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction();
  const parsed = z.object({ requestId: z.uuid() }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: "Datos inválidos." };
  await requireRequestAccess(staff, parsed.data.requestId);
  const { requestId } = parsed.data;
  const deleted = await db.transaction(async (tx) => {
    const rows = await tx.delete(creditUses).where(eq(creditUses.requestId, requestId)).returning({ allowanceId: creditUses.allowanceId });
    if (rows.length) await tx.insert(requestEvents).values({ requestId, type: "credito_devuelto", actor: actorOf(staff), data: {} });
    return rows.length;
  });
  if (!deleted) return { error: "La solicitud no tenía crédito aplicado." };
  refresh();
  return done("Crédito devuelto al plan.");
}
