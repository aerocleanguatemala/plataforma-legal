"use server";

import { refresh } from "next/cache";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { conflictChecks, db, requestEvents, serviceCategories, serviceRequests, services } from "@/db";
import type { FormState } from "@/components/action-form";
import { isLitigationCategory } from "@/db/data/rubros";
import { conflictGate } from "@/lib/requests/conflict-gate";
import { requireRequestAccess } from "@/lib/access";
import { actorOf, requireStaffAction } from "@/lib/staff";
import { cancelPendingCharges, createFirmCharge, MIN_CENTS, onlinePayments, recordRequestTransfer } from "@/lib/payments";

const done = (ok: string): FormState => ({ ok, nonce: Date.now() });

/**
 * El abogado envía al cliente el monto a pagar (servicios con precio por confirmar).
 * Cuenta como enviar la propuesta: en litigio exige la revisión de conflictos "sin conflicto".
 */
export async function sendCharge(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction();
  const parsed = z
    .object({
      requestId: z.uuid(),
      amount: z
        .string()
        .trim()
        .transform((v) => Number(v.replace(/[,\sQq]/g, "")))
        .pipe(z.number().positive("Escribe el monto.").max(10_000_000)),
      concept: z.string().trim().min(3, "Escribe el concepto.").max(160),
    })
    .safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { requestId, amount, concept } = parsed.data;
  await requireRequestAccess(staff, requestId);
  const cents = Math.round(amount * 100);
  if (cents < MIN_CENTS) return { error: "El monto mínimo para cobrar es Q 5.00." };

  const [row] = await db
    .select({ r: serviceRequests, categorySlug: serviceCategories.slug })
    .from(serviceRequests)
    .innerJoin(services, eq(services.id, serviceRequests.serviceId))
    .innerJoin(serviceCategories, eq(serviceCategories.id, services.categoryId))
    .where(eq(serviceRequests.id, requestId))
    .limit(1);
  if (!row) return { error: "La solicitud no existe." };
  if (["completada", "rechazada", "cancelada"].includes(row.r.status)) return { error: "La solicitud ya está cerrada." };
  const [check] = await db
    .select({ result: conflictChecks.result })
    .from(conflictChecks)
    .where(eq(conflictChecks.requestId, requestId))
    .orderBy(desc(conflictChecks.createdAt))
    .limit(1);
  const blocked = conflictGate({ isLitigation: isLitigationCategory(row.categorySlug), to: "cotizada", latestResult: check?.result ?? null });
  if (blocked) return { error: blocked };

  const actor = actorOf(staff);
  await createFirmCharge({ requestId, amountCents: cents, description: concept, actor });
  if (row.r.status === "nueva" || row.r.status === "en_revision") {
    await db.update(serviceRequests).set({ status: "cotizada", updatedAt: new Date() }).where(eq(serviceRequests.id, requestId));
    await db.insert(requestEvents).values({ requestId, type: "estado_cambiado", actor, data: { de: row.r.status, a: "cotizada" } });
  }
  refresh();
  return done(onlinePayments() ? "Cobro enviado. El cliente recibió un correo con el enlace para pagar." : "Cobro enviado. Cuando llegue la transferencia, un administrador registra el pago aquí.");
}

/** Confirma que llegó la transferencia (solo administradores, que son quienes ven los pagos). */
export async function registerTransfer(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction({ adminOnly: true });
  const parsed = z
    .object({ reference: z.string().regex(/^NF-[A-Z0-9]{8}$/), receipt: z.string().trim().max(60).optional().default("") })
    .safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: "Datos inválidos." };
  const r = await recordRequestTransfer(parsed.data.reference, { receipt: parsed.data.receipt, actor: actorOf(staff) });
  if ("error" in r) return { error: r.error };
  refresh();
  return done("Pago registrado. Le avisamos al cliente por correo.");
}

export async function cancelCharge(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction();
  const id = z.uuid().safeParse(fd.get("requestId"));
  if (!id.success) return { error: "Datos inválidos." };
  await requireRequestAccess(staff, id.data);
  await cancelPendingCharges(id.data);
  await db.insert(requestEvents).values({ requestId: id.data, type: "cobro_cancelado", actor: actorOf(staff), data: {} });
  refresh();
  return done("Cobro cancelado.");
}
