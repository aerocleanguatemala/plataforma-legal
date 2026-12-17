import { NextResponse, type NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { auditLog, db, subscriptions } from "@/db";
import { findByCheckout, markPaid } from "@/lib/payments";
import { verifySvixSignature } from "@/lib/payments/webhook-signature";

/**
 * Avisos de Recurrente (configurar en su panel: Desarrolladores > Webhooks, apuntando a /api/pagos/recurrente).
 * - intent.succeeded / payment_intent.succeeded: confirma el pago aunque el cliente no vuelva al sitio.
 * - subscription.past_due: pausa el plan (no se pueden usar créditos) hasta que se pague.
 * - subscription.cancel: cancela el plan.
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
    await markPaid(p.id);
  } else if ((type === "subscription.past_due" || type === "subscription.cancel") && p.subscriptionId) {
    const to = type === "subscription.cancel" ? "cancelada" : "pausada";
    const from = type === "subscription.cancel" ? ["activa", "pausada", "solicitada"] : ["activa"];
    const [s] = await db.select().from(subscriptions).where(eq(subscriptions.id, p.subscriptionId)).limit(1);
    if (s && from.includes(s.status)) {
      const now = new Date();
      await db
        .update(subscriptions)
        .set({ status: to, endedAt: to === "cancelada" ? now : s.endedAt, updatedAt: now })
        .where(and(eq(subscriptions.id, s.id), eq(subscriptions.status, s.status)));
      await db.insert(auditLog).values({ entity: "subscription", entityId: s.id, action: to === "cancelada" ? "cancelar" : "pausar", actor: "pasarela:recurrente", data: { evento: type } });
    }
  }
  // Para el historial de la firma: cada aviso queda registrado.
  await db.insert(auditLog).values({ entity: "payment", entityId: p.id, action: `aviso:${type}`.slice(0, 60), actor: "pasarela:recurrente", data: {} });
  return NextResponse.json({ ok: true });
}
