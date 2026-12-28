import "server-only";
import { and, desc, eq } from "drizzle-orm";
import {
  auditLog,
  requestIntakes,
  conflictChecks,
  db,
  payments,
  requestEvents,
  serviceCategories,
  serviceRequests,
  services,
  subscriptionPlans,
  subscriptions,
  type Payment,
} from "@/db";
import { isLitigationCategory } from "@/db/data/rubros";
import { COMPONENT_KIND_LABELS, type ComponentKind } from "@/lib/quote/types";
import { conflictGate } from "@/lib/requests/conflict-gate";
import { adminEmails, queueEmails } from "@/lib/email/send";
import { templates } from "@/lib/email/templates";
import { siteUrl } from "@/lib/site-url";
import { formForService } from "@/lib/intake/forms";
import { MESES_PAGO_ANUAL } from "@/lib/legal/planes";
import { MIN_CENTS, onlinePayments, providerFor, providerName } from "./providers";

export { providerName, providerFor, onlinePayments, MIN_CENTS };

const OFFLINE = "El pago en línea no está disponible. Tu abogado te indica cómo pagar por transferencia.";

/** IVA de los planes (los precios de planes se muestran "+ IVA"). */
export const PLAN_TAX_RATE = 0.12;

type Line = { label: string; amount: number };

/**
 * Estados en los que el cliente puede pagar el precio fijo del catálogo.
 * Decisión de Pablo (21 dic 2026): el cliente paga solo después de que un abogado lo contacta y confirma
 * el alcance y el precio. Por eso "nueva" y "en_revision" ya no se pueden pagar: el abogado envía el cobro
 * desde el panel (o pasa la solicitud a "Propuesta enviada") y recién ahí se habilita el pago.
 */
const PAYABLE_STATUSES = ["cotizada", "aceptada"] as const;
/** Estados en los que la solicitud espera que el abogado confirme antes de habilitar el pago. */
const AWAITING_STATUSES = ["nueva", "en_revision"] as const;

async function loadRequest(reference: string) {
  const [row] = await db
    .select({ r: serviceRequests, serviceName: services.name, serviceSlug: services.slug, categorySlug: serviceCategories.slug })
    .from(serviceRequests)
    .innerJoin(services, eq(services.id, serviceRequests.serviceId))
    .innerJoin(serviceCategories, eq(serviceCategories.id, services.categoryId))
    .where(eq(serviceRequests.reference, reference))
    .limit(1);
  return row ?? null;
}

/**
 * Qué se puede pagar de una solicitud:
 * - un cobro pendiente que envió la firma (servicios con precio por confirmar, después de cotizar), o
 * - el precio fijo que el cliente vio al pedir, si todavía no lo ha pagado.
 */
export async function paymentInfoForRequest(reference: string) {
  const row = await loadRequest(reference);
  if (!row) return null;
  const { r } = row;
  const list = await db.select().from(payments).where(eq(payments.requestId, r.id)).orderBy(desc(payments.createdAt));
  const paidList = list.filter((p) => p.status === "pagado");
  const paid = paidList[0] ?? null;
  const paidTotal = paidList.reduce((a, p) => a + p.amountCents, 0);
  const pending = list.find((p) => p.status === "pendiente") ?? null;

  let due: { amountCents: number; description: string; breakdown: Line[]; existing: Payment | null } | null = null;
  if (pending?.part === "anticipo") {
    // El cliente abrió el pago del 50 % y no lo terminó: se le vuelve a ofrecer el total para que elija de nuevo.
    const lines = pending.breakdown.slice(0, -3);
    const total = pending.breakdown.at(-3)?.amount ?? pending.amountCents * 2;
    due = { amountCents: total, description: pending.description.replace(/: anticipo \(50 %\)$/, ""), breakdown: lines, existing: pending };
  } else if (pending) {
    due = { amountCents: pending.amountCents, description: pending.description, breakdown: pending.breakdown, existing: pending };
  } else if (
    !paid &&
    r.priceShownToClient &&
    r.quoteSnapshot.status === "priced" &&
    r.quoteSnapshot.total >= MIN_CENTS &&
    (PAYABLE_STATUSES as readonly string[]).includes(r.status)
  ) {
    const q = r.quoteSnapshot;
    const breakdown: Line[] = [
      ...Object.entries(q.subtotals)
        .filter(([, v]) => (v ?? 0) > 0)
        .map(([k, v]) => ({ label: COMPONENT_KIND_LABELS[k as ComponentKind] ?? k, amount: v! })),
      ...(q.tax > 0 ? [{ label: q.taxLabel, amount: q.tax }] : []),
    ];
    due = { amountCents: q.total, description: row.serviceName, breakdown, existing: null };
  }
  // Primero los datos, después el pago: el precio fijo no se cobra hasta que el cliente envía todos sus requisitos.
  let intakePending = false;
  if (due && !due.existing && formForService(row.serviceSlug)) {
    const [intake] = await db.select({ status: requestIntakes.status }).from(requestIntakes).where(eq(requestIntakes.requestId, r.id)).limit(1);
    intakePending = intake?.status !== "enviado";
  }
  // Decisión de Pablo (17 dic 2026): se cobra el 100 % al pedir, con opción de cuotas en la pasarela; ya no hay 50 % de anticipo.
  // El código del anticipo se conserva solo para pagos que ya existían con esa modalidad.
  const halfAllowed = false;
  const awaitingConfirmation = !paid && !due && (AWAITING_STATUSES as readonly string[]).includes(r.status);
  return {
    request: r,
    serviceName: row.serviceName,
    isLitigation: isLitigationCategory(row.categorySlug),
    paid,
    paidTotal,
    due,
    intakePending,
    awaitingConfirmation,
    halfAllowed,
    history: list,
  };
}

export async function paymentInfoForSubscription(subscriptionId: string) {
  const [row] = await db
    .select({ s: subscriptions, plan: subscriptionPlans })
    .from(subscriptions)
    .innerJoin(subscriptionPlans, eq(subscriptionPlans.id, subscriptions.planId))
    .where(eq(subscriptions.id, subscriptionId))
    .limit(1);
  if (!row) return null;
  const list = await db.select().from(payments).where(eq(payments.subscriptionId, subscriptionId)).orderBy(desc(payments.createdAt));
  const paid = list.find((p) => p.status === "pagado") ?? null;
  const price = row.plan.priceMonthly;
  let due: { amountCents: number; description: string; breakdown: Line[] } | null = null;
  if (!paid && row.s.status === "solicitada" && price != null && price > 0) {
    const tax = Math.round(price * PLAN_TAX_RATE);
    due = {
      amountCents: price + tax,
      description: `Plan ${row.plan.name} (mensual)`,
      breakdown: [
        { label: `Plan ${row.plan.name}, primer mes`, amount: price },
        { label: "IVA", amount: tax },
      ],
    };
  }
  return { subscription: row.s, plan: row.plan, paid, due, history: list };
}

/** Crea (o reutiliza) el pago pendiente y abre el pago en la pasarela. Devuelve la dirección a la que hay que ir. */
async function openCheckout(p: Payment, opts: { successPath: string; cancelPath: string; recurringMonthly?: boolean }) {
  const provider = providerFor(p.provider);
  const base = siteUrl();
  const { checkoutId, url } = await provider.createCheckout({
    paymentId: p.id,
    description: p.description,
    amountCents: p.amountCents,
    currency: p.currency,
    successUrl: `${base}${opts.successPath}`,
    cancelUrl: `${base}${opts.cancelPath}`,
    recurringMonthly: opts.recurringMonthly,
  });
  await db.update(payments).set({ providerCheckoutId: checkoutId, updatedAt: new Date() }).where(eq(payments.id, p.id));
  return url;
}

/** Mitad del total (redondeada hacia arriba, para que el saldo nunca sea mayor que el anticipo). */
export const half = (cents: number) => Math.ceil(cents / 2);

export async function startRequestPayment(reference: string, plan: "total" | "mitad" = "total") {
  if (!onlinePayments()) return { error: OFFLINE } as const;
  const info = await paymentInfoForRequest(reference);
  if (!info?.due) return { error: "Esta solicitud no tiene un pago pendiente." } as const;
  if (info.intakePending) return { error: "Primero completa y envía tus datos; después pagas." } as const;
  if (plan === "mitad" && !info.halfAllowed) plan = "total";
  let p = info.due.existing;
  const wantedPart = p?.part === "saldo" ? "saldo" : plan === "mitad" ? "anticipo" : "total";
  // Si la pasarela cambió, o el cliente cambió entre pago completo y 50 %, se crea un cobro nuevo.
  if (p && (p.provider !== providerName() || p.part !== wantedPart)) {
    await db.update(payments).set({ status: "cancelado", updatedAt: new Date() }).where(eq(payments.id, p.id));
    p = null;
  }
  if (!p) {
    const total = info.due.amountCents;
    const isHalf = wantedPart === "anticipo";
    const amount = isHalf ? half(total) : total;
    [p] = await db
      .insert(payments)
      .values({
        kind: "servicio",
        requestId: info.request.id,
        clientId: info.request.clientId,
        description: isHalf ? `${info.due.description}: anticipo (50 %)` : info.due.description,
        amountCents: amount,
        breakdown: isHalf
          ? [...info.due.breakdown, { label: "Total del servicio", amount: total }, { label: "Anticipo hoy (50 %)", amount }, { label: "Saldo contra entrega (50 %)", amount: total - amount }]
          : info.due.breakdown,
        provider: providerName(),
        createdBy: info.due.existing?.createdBy ?? "cliente",
        part: wantedPart,
        payerEmail: info.request.contactEmail,
      })
      .returning();
  }
  if (wantedPart !== "saldo")
    await db.update(serviceRequests).set({ paymentPlan: plan, updatedAt: new Date() }).where(eq(serviceRequests.id, info.request.id));
  const url = await openCheckout(p, { successPath: `/pagar/volver/${p.id}`, cancelPath: `/pagar/${reference}?cancelado=1` });
  return { url } as const;
}

export async function startPlanPayment(subscriptionId: string) {
  if (!onlinePayments()) return { error: OFFLINE } as const;
  const info = await paymentInfoForSubscription(subscriptionId);
  if (!info?.due) return { error: "Este plan no tiene un pago pendiente." } as const;
  let [p] = await db
    .select()
    .from(payments)
    .where(and(eq(payments.subscriptionId, subscriptionId), eq(payments.status, "pendiente"), eq(payments.provider, providerName())))
    .limit(1);
  if (!p) {
    [p] = await db
      .insert(payments)
      .values({
        kind: "plan",
        subscriptionId,
        clientId: info.subscription.clientId,
        description: info.due.description,
        amountCents: info.due.amountCents,
        breakdown: info.due.breakdown,
        provider: providerName(),
        createdBy: "cliente",
        payerEmail: info.subscription.contactEmail,
      })
      .returning();
  }
  const url = await openCheckout(p, { successPath: `/pagar/volver/${p.id}`, cancelPath: `/pagar/plan/${subscriptionId}?cancelado=1`, recurringMonthly: true });
  return { url } as const;
}

/** Al volver de la pasarela: se consulta el estado real del pago y, si está pagado, se registra. */
export async function confirmPayment(paymentId: string) {
  const [p] = await db.select().from(payments).where(eq(payments.id, paymentId)).limit(1);
  if (!p) return null;
  if (p.status === "pagado" || !p.providerCheckoutId || p.provider === "prueba") return p;
  const status = await providerFor(p.provider).getCheckoutStatus(p.providerCheckoutId);
  if (status === "paid") return (await markPaid(p.id)) ?? p;
  if (status === "expired") await db.update(payments).set({ status: "expirado", updatedAt: new Date() }).where(eq(payments.id, p.id));
  return p;
}

export async function findByCheckout(provider: string, checkoutId: string) {
  const [p] = await db
    .select()
    .from(payments)
    .where(and(eq(payments.provider, provider), eq(payments.providerCheckoutId, checkoutId)))
    .limit(1);
  return p ?? null;
}

/**
 * Registra un pago como pagado (una sola vez, aunque llegue el aviso y el regreso del cliente a la vez) y aplica sus efectos:
 * - servicio: queda en el historial y la solicitud pasa a "aceptada" (en litigio, solo si la revisión de conflictos lo permite);
 * - plan: se activa la suscripción y empieza el primer periodo.
 */
export async function markPaid(paymentId: string, opts: { installments?: number | null; actor?: string } = {}) {
  const now = new Date();
  const result = await db.transaction(async (tx) => {
    const [p] = await tx
      .update(payments)
      .set({ status: "pagado", paidAt: now, updatedAt: now, ...(opts.installments ? { installments: opts.installments } : {}) })
      .where(and(eq(payments.id, paymentId), eq(payments.status, "pendiente")))
      .returning();
    if (!p) return null;
    let notify: { email: string; name: string; reference?: string; what: string } | null = null;

    if (p.requestId) {
      const [r] = await tx.select().from(serviceRequests).where(eq(serviceRequests.id, p.requestId)).for("update").limit(1);
      const [svc] = await tx
        .select({ name: services.name, categorySlug: serviceCategories.slug })
        .from(services)
        .innerJoin(serviceCategories, eq(serviceCategories.id, services.categoryId))
        .where(eq(services.id, r.serviceId))
        .limit(1);
      await tx.insert(requestEvents).values({
        requestId: r.id,
        type: "pago_recibido",
        actor: opts.actor ?? "cliente",
        data: { paymentId: p.id, amount: p.amountCents, currency: p.currency, parte: p.part, medio: p.provider, cuotas: p.installments ?? opts.installments ?? null },
      });
      if (["nueva", "en_revision", "cotizada"].includes(r.status)) {
        const [check] = await tx
          .select({ result: conflictChecks.result })
          .from(conflictChecks)
          .where(eq(conflictChecks.requestId, r.id))
          .orderBy(desc(conflictChecks.createdAt))
          .limit(1);
        const blocked = conflictGate({ isLitigation: isLitigationCategory(svc?.categorySlug), to: "aceptada", latestResult: check?.result ?? null });
        if (!blocked) {
          await tx.update(serviceRequests).set({ status: "aceptada", updatedAt: now }).where(eq(serviceRequests.id, r.id));
          await tx.insert(requestEvents).values({ requestId: r.id, type: "estado_cambiado", actor: "sistema", data: { de: r.status, a: "aceptada", motivo: "pago" } });
        }
      }
      notify = { email: r.contactEmail, name: r.contactName, reference: r.reference, what: svc?.name ?? p.description };
    }

    if (p.subscriptionId) {
      const [s] = await tx.select().from(subscriptions).where(eq(subscriptions.id, p.subscriptionId)).for("update").limit(1);
      if (s.status === "solicitada") {
        await tx.update(subscriptions).set({ status: "activa", startedAt: now, updatedAt: now }).where(eq(subscriptions.id, s.id));
        await tx.insert(auditLog).values({ entity: "subscription", entityId: s.id, action: "activar", actor: opts.actor ?? "sistema:pago", data: { paymentId: p.id } });
      }
      notify = { email: s.contactEmail, name: s.contactName, what: p.description };
    }
    await tx.insert(auditLog).values({ entity: "payment", entityId: p.id, action: "pagado", actor: opts.actor ?? `pasarela:${p.provider}`, data: { amount: p.amountCents } });
    return { p, notify };
  });
  if (!result) return null;
  const { p, notify } = result;
  if (p.requestId) {
    // Datos enviados + pago: la primera fase queda completa y empieza la revisión del abogado.
    const { syncDataPhase } = await import("@/lib/phases");
    await syncDataPhase(p.requestId).catch((e) => console.error("fase de datos", e));
  }
  if (notify) {
    try {
      await queueEmails([
        {
          kind: "pago_recibido",
          to: notify.email,
          requestId: p.requestId ?? undefined,
          ...templates.pagoRecibido({ name: notify.name, what: notify.what, amount: p.amountCents, currency: p.currency, reference: notify.reference }),
        },
        ...(await adminEmails()).map((to) => ({
          kind: "pago_recibido_firma",
          to,
          requestId: p.requestId ?? undefined,
          ...templates.pagoRecibidoFirma({ what: notify.what, amount: p.amountCents, currency: p.currency, reference: notify.reference }),
        })),
      ]);
    } catch (e) {
      console.error("avisos de pago", e);
    }
  }
  return p;
}

const withReceipt = (description: string, receipt: string) => (receipt ? `${description} · Boleta ${receipt}` : description);

/** Un administrador confirma que llegó la transferencia de una solicitud: se registra el pago y arranca el trabajo. */
export async function recordRequestTransfer(reference: string, opts: { receipt: string; actor: string }) {
  const info = await paymentInfoForRequest(reference);
  if (!info?.due) return { error: "Esta solicitud no tiene un pago pendiente. Envía primero el cobro." } as const;
  const { due, request } = info;
  const now = new Date();
  // El 50 % de anticipo ya no se usa: si quedó uno abierto, se registra el total en un cobro nuevo.
  let id = due.existing && due.existing.part !== "anticipo" ? due.existing.id : null;
  if (id) {
    const [p] = await db
      .update(payments)
      .set({ provider: "transferencia", providerCheckoutId: null, description: withReceipt(due.description, opts.receipt), updatedAt: now })
      .where(and(eq(payments.id, id), eq(payments.status, "pendiente")))
      .returning({ id: payments.id });
    if (!p) return { error: "Ese cobro ya no está pendiente." } as const;
  } else {
    await cancelPendingCharges(request.id);
    const [p] = await db
      .insert(payments)
      .values({
        kind: "servicio",
        requestId: request.id,
        clientId: request.clientId,
        description: withReceipt(due.description, opts.receipt),
        amountCents: due.amountCents,
        breakdown: due.breakdown,
        provider: "transferencia",
        createdBy: opts.actor,
        payerEmail: request.contactEmail,
      })
      .returning({ id: payments.id });
    id = p.id;
  }
  const paid = await markPaid(id, { actor: opts.actor });
  return paid ? ({ paid } as const) : ({ error: "Ese pago ya estaba registrado." } as const);
}

/** Lo que se transfiere por un plan, con IVA. */
export const planTransferAmount = (priceMonthly: number, period: "mes" | "año") => {
  const base = period === "año" ? priceMonthly * MESES_PAGO_ANUAL : priceMonthly;
  return { base, tax: Math.round(base * PLAN_TAX_RATE), total: base + Math.round(base * PLAN_TAX_RATE) };
};

/**
 * Un administrador confirma que llegó la transferencia de un plan (la primera lo activa; las siguientes quedan en el
 * historial, que es de donde salen los "3 meses pagados" para usar el litigio y si el plan es anual).
 */
export async function recordPlanTransfer(subscriptionId: string, opts: { period: "mes" | "año"; receipt: string; actor: string }) {
  const info = await paymentInfoForSubscription(subscriptionId);
  if (!info) return { error: "La suscripción no existe." } as const;
  if (info.subscription.status === "cancelada") return { error: "Ese plan ya está cancelado." } as const;
  if (!info.plan.priceMonthly) return { error: "Este plan no tiene precio. Ponlo primero en Planes." } as const;
  const { base, tax, total } = planTransferAmount(info.plan.priceMonthly, opts.period);
  const label = opts.period === "año" ? "anual" : "mensual";
  const [p] = await db
    .insert(payments)
    .values({
      kind: "plan",
      subscriptionId,
      clientId: info.subscription.clientId,
      description: withReceipt(`Plan ${info.plan.name} (${label})`, opts.receipt),
      amountCents: total,
      breakdown: [
        { label: `Plan ${info.plan.name}, pago ${label}`, amount: base },
        { label: "IVA", amount: tax },
      ],
      provider: "transferencia",
      createdBy: opts.actor,
      payerEmail: info.subscription.contactEmail,
    })
    .returning({ id: payments.id });
  const paid = await markPaid(p.id, { actor: opts.actor });
  return paid ? ({ paid } as const) : ({ error: "No se pudo registrar el pago." } as const);
}

/** La firma pide al cliente el pago de una solicitud (después de cotizar). Reemplaza un cobro pendiente anterior. */
export async function createFirmCharge(opts: { requestId: string; amountCents: number; description: string; actor: string; part?: "total" | "saldo" }) {
  const now = new Date();
  const out = await db.transaction(async (tx) => {
    const [r] = await tx.select().from(serviceRequests).where(eq(serviceRequests.id, opts.requestId)).limit(1);
    if (!r) return null;
    await tx
      .update(payments)
      .set({ status: "cancelado", updatedAt: now })
      .where(and(eq(payments.requestId, r.id), eq(payments.status, "pendiente")));
    const [p] = await tx
      .insert(payments)
      .values({
        kind: "servicio",
        requestId: r.id,
        clientId: r.clientId,
        description: opts.description,
        amountCents: opts.amountCents,
        breakdown: [{ label: opts.description, amount: opts.amountCents }],
        provider: providerName(),
        createdBy: opts.actor,
        part: opts.part ?? "total",
        payerEmail: r.contactEmail,
      })
      .returning();
    await tx.insert(requestEvents).values({
      requestId: r.id,
      type: "cobro_enviado",
      actor: opts.actor,
      data: { paymentId: p.id, amount: p.amountCents, currency: p.currency, concepto: opts.description },
    });
    return { r, p };
  });
  if (!out) return null;
  await queueEmails([
    {
      kind: "cobro_enviado",
      to: out.r.contactEmail,
      requestId: out.r.id,
      ...templates.cobroPendiente({ name: out.r.contactName, reference: out.r.reference, amount: out.p.amountCents, currency: out.p.currency }),
    },
  ]).catch((e) => console.error("aviso de cobro", e));
  return out.p;
}

export async function cancelPendingCharges(requestId: string) {
  await db
    .update(payments)
    .set({ status: "cancelado", updatedAt: new Date() })
    .where(and(eq(payments.requestId, requestId), eq(payments.status, "pendiente")));
}

/** A dónde llevar al cliente después de pagar: su solicitud o su plan en el portal, o la página pública del pago. */
export async function destinationAfterPayment(p: Payment, userId: string | null) {
  const ok = p.status === "pagado" ? "ok" : "pendiente";
  if (p.subscriptionId) return `/portal/plan?pago=${ok}`;
  if (p.requestId) {
    const [r] = await db
      .select({ reference: serviceRequests.reference, userId: serviceRequests.userId })
      .from(serviceRequests)
      .where(eq(serviceRequests.id, p.requestId))
      .limit(1);
    if (r && userId && r.userId === userId) return `/portal/solicitudes/${r.reference}?pago=${ok}`;
    if (r) return `/pagar/${r.reference}`;
  }
  return "/portal";
}
