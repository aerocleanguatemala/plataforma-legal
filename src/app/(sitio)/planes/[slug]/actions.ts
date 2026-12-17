"use server";

import { redirect } from "next/navigation";
import { and, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { auditLog, db, subscriptionPlans, subscriptions } from "@/db";
import { resolveClient } from "@/lib/clients";
import { getSession } from "@/lib/session";
import { adminEmails, queueEmails } from "@/lib/email/send";
import { templates } from "@/lib/email/templates";

export type SubscribeState = { error?: string };

const schema = z.object({
  planId: z.uuid(),
  companyName: z.string().trim().max(160).transform((v) => v || null),
  contactPhone: z.string().trim().regex(/^[+\d][\d\s-]{6,20}$/, "Escribe un teléfono válido."),
  accept: z.literal("on", "Debes aceptar las condiciones del plan."),
});

/** El cliente pide un plan. Queda "solicitada" hasta que la firma acuerde el cobro y lo active. */
export async function requestSubscription(_prev: SubscribeState, fd: FormData): Promise<SubscribeState> {
  const session = await getSession();
  if (!session) return { error: "Inicia sesión para continuar." };
  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { planId, companyName, contactPhone } = parsed.data;
  const u = session.user;

  const [plan] = await db.select().from(subscriptionPlans).where(and(eq(subscriptionPlans.id, planId), eq(subscriptionPlans.active, true))).limit(1);
  if (!plan) return { error: "Ese plan ya no está disponible." };
  const [mine] = await db.select({ id: subscriptions.id }).from(subscriptions).where(and(eq(subscriptions.userId, u.id), ne(subscriptions.status, "cancelada"))).limit(1);
  if (mine) redirect("/portal/plan");

  const result = await db.transaction(async (tx) => {
    const clientId = await resolveClient(tx, { contactName: u.name, contactEmail: u.email, contactPhone, companyName });
    const [open] = await tx.select({ id: subscriptions.id }).from(subscriptions).where(and(eq(subscriptions.clientId, clientId), ne(subscriptions.status, "cancelada"))).limit(1);
    if (open) return "Tu empresa ya tiene un plan vigente o en trámite. Escríbenos si quieres cambiarlo.";
    const [s] = await tx
      .insert(subscriptions)
      .values({ clientId, planId, userId: u.id, contactName: u.name, contactEmail: u.email })
      .returning({ id: subscriptions.id });
    await tx.insert(auditLog).values({ entity: "subscription", entityId: s.id, action: "solicitada", actor: `cliente:${u.id}`, data: { plan: plan.name } });
    return { clientId, subscriptionId: s.id };
  });
  if (typeof result === "string") return { error: result };
  await queueEmails(
    (await adminEmails()).map((to) => ({ kind: "plan_pedido", to, ...templates.planPedido({ planName: plan.name, clientName: companyName ?? u.name, clientId: result.clientId }) })),
  ).catch((e) => console.error("aviso de plan pedido", e));
  // Plan con precio publicado: se paga el primer mes con tarjeta y se activa solo.
  if (plan.priceMonthly != null && plan.priceMonthly > 0) redirect(`/pagar/plan/${result.subscriptionId}`);
  redirect("/portal/plan?nuevo=1");
}
