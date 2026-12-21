"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db, payments, subscriptionPlans, subscriptions } from "@/db";
import { and, eq } from "drizzle-orm";
import { getSession } from "@/lib/session";
import { acceptedLegal, planAcceptanceVersion, recordAcceptance } from "@/lib/legal/acceptance";
import { destinationAfterPayment, markPaid, providerName, startPlanPayment, startRequestPayment } from "@/lib/payments";

export type PayState = { error?: string };

const LEGAL_ERROR = "Para pagar acepta los Términos y condiciones y la Política de privacidad.";
const PLAN_LEGAL_ERROR = "Para pagar acepta los Términos y condiciones, los términos del plan y la Política de privacidad.";

/** Abre el pago de una solicitud. Se puede pagar con el código de referencia (también sin cuenta). */
export async function payRequest(_prev: PayState, fd: FormData): Promise<PayState> {
  const reference = String(fd.get("reference") ?? "");
  if (!/^NF-[A-Z0-9]{8}$/.test(reference)) return { error: "Referencia inválida." };
  if (!acceptedLegal(fd)) return { error: LEGAL_ERROR };
  let url: string;
  try {
    const plan = fd.get("plan") === "mitad" ? "mitad" : "total";
    const r = await startRequestPayment(reference, plan);
    if ("error" in r) return { error: r.error };
    const session = await getSession();
    await recordAcceptance({ context: "pago", userId: session?.user.id, email: session?.user.email, subject: reference });
    url = r.url;
  } catch (e) {
    console.error("payRequest", e);
    return { error: "No pudimos abrir el pago. Intenta de nuevo en un momento." };
  }
  redirect(url);
}

export async function payPlan(_prev: PayState, fd: FormData): Promise<PayState> {
  const session = await getSession();
  if (!session) return { error: "Inicia sesión para continuar." };
  const id = z.uuid().safeParse(fd.get("subscriptionId"));
  if (!id.success) return { error: "Datos inválidos." };
  if (!acceptedLegal(fd)) return { error: PLAN_LEGAL_ERROR };
  const [mine] = await db
    .select({ id: subscriptions.id, slug: subscriptionPlans.slug })
    .from(subscriptions)
    .innerJoin(subscriptionPlans, eq(subscriptionPlans.id, subscriptions.planId))
    .where(and(eq(subscriptions.id, id.data), eq(subscriptions.userId, session.user.id)))
    .limit(1);
  if (!mine) return { error: "Ese plan no es tuyo." };
  let url: string;
  try {
    const r = await startPlanPayment(id.data);
    if ("error" in r) return { error: r.error };
    await recordAcceptance({ context: "plan", userId: session.user.id, email: session.user.email, subject: id.data, termsVersion: planAcceptanceVersion(mine.slug) });
    url = r.url;
  } catch (e) {
    console.error("payPlan", e);
    return { error: "No pudimos abrir el pago. Intenta de nuevo en un momento." };
  }
  redirect(url);
}

/** Pantalla de pago simulada (solo en modo de prueba): marca el pago como pagado sin cobrar nada. */
export async function simulatePayment(_prev: PayState, fd: FormData): Promise<PayState> {
  if (providerName() !== "prueba") return { error: "El modo de prueba está desactivado." };
  const id = z.uuid().safeParse(fd.get("paymentId"));
  if (!id.success) return { error: "Datos inválidos." };
  const card = String(fd.get("card") ?? "").replace(/\s/g, "");
  const [p] = await db.select().from(payments).where(eq(payments.id, id.data)).limit(1);
  if (!p || p.provider !== "prueba") return { error: "Pago no encontrado." };
  if (card === "4000000000000002") return { error: "Tarjeta rechazada (tarjeta de prueba para rechazo). Usa 4242 4242 4242 4242." };
  if (!/^\d{15,16}$/.test(card)) return { error: "Escribe un número de tarjeta de prueba, por ejemplo 4242 4242 4242 4242." };
  const cuotas = Number(fd.get("cuotas") ?? 0);
  const paid = (await markPaid(p.id, { installments: [3, 6, 12, 18, 24].includes(cuotas) ? cuotas : null })) ?? p;
  const session = await getSession();
  redirect(await destinationAfterPayment(paid, session?.user.id ?? null));
}
