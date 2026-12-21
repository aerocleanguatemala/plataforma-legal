import { NextResponse, type NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { auditLog, db, payments, subscriptions } from "@/db";
import type { Payment } from "@/db/schema";
import { currentPeriod } from "@/lib/subscriptions/period";
import { findByCheckout, markPaid } from "@/lib/payments";
import { verifySvixSignature } from "@/lib/payments/webhook-signature";

/**
 * Avisos de Recurrente (configurar en su panel: Desarrolladores > Webhooks, apuntando a /api/pagos/recurrente).
 * - intent.succeeded / payment_intent.succeeded: confirma el pago aunque el cliente no vuelva al sitio.
 * - subscription.past_due: pausa el plan (no se pueden usar créditos) hasta que se pague.
 * - subscription.cancel: el plan termina al final del mes pagado (no se corta antes).
 * - Cobros mensuales siguientes: se registran como pagos del plan (cuentan para los "meses pagados").
 */
export async function POST(req: NextRequest) {
  const secret = process.env.RECURRENTE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "sin configurar" }, { status: 503 });
  const body = await req.text();
  const ok = verifySvixSignature({
    secret,
    id: req.headers.get("svix-id"),
    timestamp: req.headers.get("svix-timestamp"),
    signature: req.headers.get("svix-signature"),
    body,
  });
  if (!ok) return NextResponse.json({ error: "firma inválida" }, { status: 401 });

  let event: { event_type?: string; checkout?: { id?: string }; subscription?: { checkout_id?: string }; checkout_id?: string };
  try {
    event = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "cuerpo inválido" }, { status: 400 });
  }
  const type = event.event_type ?? "";
  const checkoutId = event.checkout?.id ?? event.checkout_id ?? event.subscription?.checkout_id;
  if (!checkoutId) return NextResponse.json({ ok: true, ignorado: type });
  const p = await findByCheckout("recurrente", checkoutId);
  if (!p) return NextResponse.json({ ok: true, desconocido: checkoutId });

  if (type === "intent.succeeded" || type === "payment_intent.succeeded") {
    if (p.status === "pagado" && p.subscriptionId) {
      // Cobro mensual siguiente del plan: queda como un pago más. El id del aviso evita duplicarlo si llega dos veces.
      await recordRenewal(p, req.headers.get("svix-id") ?? "");
    } else {
      await markPaid(p.id);
    }
  } else if (type === "subscription.cancel" && p.subscriptionId) {
    const [s] = await db.select().from(subscriptions).where(eq(subscriptions.id, p.subscriptionId)).limit(1);
    if (s?.status === "solicitada") {
      const now = new Date();
      await db.update(subscriptions).set({ status: "cancelada", endedAt: now, updatedAt: now }).where(and(eq(subscriptions.id, s.id), eq(subscriptions.status, "solicitada")));
      await db.insert(auditLog).values({ entity: "subscription", entityId: s.id, action: "cancelar", actor: "pasarela:recurrente", data: { evento: type } });
    } else if (s && ["activa", "pausada"].includes(s.status) && !s.cancelAt && s.startedAt) {
      // Se canceló en la pasarela sin pasar por el portal: el plan sigue hasta el final del mes pagado; el cron lo cierra.
      const endsAt = currentPeriod(s.startedAt).end;
      await db.update(subscriptions).set({ cancelAt: endsAt, cancelRequestedAt: new Date(), updatedAt: new Date() }).where(eq(subscriptions.id, s.id));
      await db.insert(auditLog).values({ entity: "subscription", entityId: s.id, action: "cancelacion_pedida", actor: "pasarela:recurrente", data: { evento: type, termina: endsAt.toISOString() } });
    }
  } else if (type === "subscription.past_due" && p.subscriptionId) {
    const [s] = await db.select().from(subscriptions).where(eq(subscriptions.id, p.subscriptionId)).limit(1);
    if (s?.status === "activa") {
      const now = new Date();
      await db.update(subscriptions).set({ status: "pausada", updatedAt: now }).where(and(eq(subscriptions.id, s.id), eq(subscriptions.status, "activa")));
      await db.insert(auditLog).values({ entity: "subscription", entityId: s.id, action: "pausar", actor: "pasarela:recurrente", data: { evento: type } });
    }
  }
  // Para el historial de la firma: cada aviso queda registrado.
  await db.insert(auditLog).values({ entity: "payment", entityId: p.id, action: `aviso:${type}`.slice(0, 60), actor: "pasarela:recurrente", data: {} });
  return NextResponse.json({ ok: true });
}

async function recordRenewal(first: Payment, eventId: string) {
  if (!eventId) return;
  const now = new Date();
  await db
    .insert(payments)
    .values({
      kind: "plan",
      subscriptionId: first.subscriptionId,
      clientId: first.clientId,
      description: first.description,
      amountCents: first.amountCents,
      currency: first.currency,
      status: "pagado",
      provider: first.provider,
      providerCheckoutId: `${first.providerCheckoutId}:${eventId}`,
      createdBy: "pasarela",
      payerEmail: first.payerEmail,
      paidAt: now,
    })
    .onConflictDoNothing();
}
