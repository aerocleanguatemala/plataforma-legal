/**
 * Cancelación de planes (Términos, sección 9; reglas de Pablo, 21 dic 2026):
 * - Plan solicitado y sin pagar: se cancela al momento.
 * - Plan pagado por año: no hay devolución; sigue hasta el final del año pagado y no se renueva.
 * - Plan mensual: aviso de por lo menos 2 meses. Termina al final del primer mes del plan que cierre 2 meses o más
 *   después de la solicitud, y esas mensualidades se cobran. En Arranque, nunca antes del final del mes 3.
 * - Con litigio trabajado antes de los 12 meses: además, la firma revisa y le dice al cliente el monto pendiente.
 *   El sistema no calcula ni cobra nada por su cuenta.
 * - Si hay asuntos abiertos cubiertos por el plan, el cliente acepta que al terminar la firma ya no los atiende.
 * En todos los casos se detienen los cobros futuros, se avisa al cliente y a la firma, y queda en la bitácora.
 */
import { and, eq, inArray, notInArray } from "drizzle-orm";
import { auditLog, creditUses, db, payments, planAllowances, serviceCategories, serviceRequests, services, subscriptionPlans, subscriptions } from "@/db";
import { isLitigationCategory } from "@/db/data/rubros";
import { adminEmails, queueEmails } from "@/lib/email/send";
import { templates } from "@/lib/email/templates";
import { providerFor } from "@/lib/payments/providers";
import { currentPeriod, currentYear } from "./period";

export type CancelPlan =
  | { kind: "inmediata" }
  | {
      kind: "programada";
      endsAt: Date;
      /** Mensualidades que todavía se cobran antes de terminar (aviso de 2 meses o permanencia). */
      pendientes: number;
      /** Pagado por año: sin devolución y sin más cobros. */
      anual: boolean;
      /** Litigio trabajado, o marca o sociedad usadas, antes de 12 meses: la firma revisa el monto pendiente. */
      revision: boolean;
    };

const MESES_DE_AVISO = 2;

/** Regla pura (se prueba sin base de datos). */
export function cancellationPlan(p: {
  status: string;
  startedAt: Date | null;
  planHasLitigation: boolean;
  litigationWorked: boolean;
  /** Usó cupos anuales de marca o sociedad: si cancela antes de 12 meses, los paga a precio normal (lo dice la firma). */
  annualExtrasUsed?: boolean;
  annual?: boolean;
  now?: Date;
}): CancelPlan {
  const now = p.now ?? new Date();
  if (p.status === "solicitada" || !p.startedAt) return { kind: "inmediata" };
  let period = currentPeriod(p.startedAt, now);
  const revision = ((p.planHasLitigation && p.litigationWorked) || !!p.annualExtrasUsed) && period.number <= 12;
  if (p.annual) return { kind: "programada", endsAt: currentYear(p.startedAt, now).end, pendientes: 0, anual: true, revision };
  const aviso = new Date(now);
  aviso.setMonth(aviso.getMonth() + MESES_DE_AVISO);
  const minMes = p.planHasLitigation ? 1 : 3;
  let pendientes = 0;
  while (period.end < aviso || period.number < minMes) {
    period = currentPeriod(p.startedAt, period.end);
    pendientes++;
  }
  return { kind: "programada", endsAt: period.end, pendientes, anual: false, revision };
}

async function litigationFacts(subId: string, planId: string) {
  const allowances = await db.select().from(planAllowances).where(eq(planAllowances.planId, planId));
  const ids = [...new Set(allowances.flatMap((a) => a.serviceIds))];
  const cats = ids.length
    ? await db
        .select({ id: services.id, slug: serviceCategories.slug })
        .from(services)
        .innerJoin(serviceCategories, eq(serviceCategories.id, services.categoryId))
        .where(inArray(services.id, ids))
    : [];
  const litServices = new Set(cats.filter((c) => isLitigationCategory(c.slug)).map((c) => c.id));
  const litAllowances = allowances.filter((a) => a.serviceIds.some((s) => litServices.has(s))).map((a) => a.id);
  const used = litAllowances.length
    ? await db
        .select({ id: creditUses.id })
        .from(creditUses)
        .where(and(eq(creditUses.subscriptionId, subId), inArray(creditUses.allowanceId, litAllowances)))
        .limit(1)
    : [];
  // Cupos anuales que no son litigio (marca, sociedad) ya usados en esta suscripción.
  const extraIds = allowances.filter((a) => a.period === "año" && !litAllowances.includes(a.id)).map((a) => a.id);
  const extras = extraIds.length
    ? await db
        .select({ name: planAllowances.name, reference: serviceRequests.reference })
        .from(creditUses)
        .innerJoin(planAllowances, eq(planAllowances.id, creditUses.allowanceId))
        .innerJoin(serviceRequests, eq(serviceRequests.id, creditUses.requestId))
        .where(and(eq(creditUses.subscriptionId, subId), inArray(creditUses.allowanceId, extraIds)))
    : [];
  return {
    planHasLitigation: litAllowances.length > 0,
    litigationWorked: used.length > 0,
    annualExtrasUsed: extras.length > 0,
    extras: extras.map((e) => `${e.reference} · ${e.name.replace(/ \(gastos aparte\)$/, "")}`),
  };
}

/** Pagado por año: el último cobro del plan pagado cubre 10 mensualidades o más (2 meses gratis). */
async function paidAnnually(subId: string, planId: string) {
  const [plan] = await db.select({ price: subscriptionPlans.priceMonthly }).from(subscriptionPlans).where(eq(subscriptionPlans.id, planId)).limit(1);
  if (!plan?.price) return false;
  const paid = await db
    .select({ amount: payments.amountCents, at: payments.paidAt })
    .from(payments)
    .where(and(eq(payments.subscriptionId, subId), eq(payments.kind, "plan"), eq(payments.status, "pagado")));
  const last = paid.sort((a, b) => (b.at?.getTime() ?? 0) - (a.at?.getTime() ?? 0))[0];
  return !!last && last.amount >= plan.price * 10;
}

/** Asuntos abiertos cubiertos por el plan (los pagados aparte no cuentan). */
export async function openPlanMatters(subId: string) {
  return db
    .select({ reference: serviceRequests.reference, serviceName: services.name })
    .from(creditUses)
    .innerJoin(serviceRequests, eq(serviceRequests.id, creditUses.requestId))
    .innerJoin(services, eq(services.id, serviceRequests.serviceId))
    .where(and(eq(creditUses.subscriptionId, subId), notInArray(serviceRequests.status, ["completada", "rechazada", "cancelada"])));
}

/** Checkout del primer cobro del plan en la pasarela (de ahí se ubica la suscripción para detener los cobros). */
async function recurringCheckout(subId: string) {
  const [p] = await db
    .select({ provider: payments.provider, checkoutId: payments.providerCheckoutId })
    .from(payments)
    .where(and(eq(payments.subscriptionId, subId), eq(payments.kind, "plan"), eq(payments.status, "pagado")))
    .orderBy(payments.createdAt)
    .limit(1);
  return p?.checkoutId ? p : null;
}

/** Detiene los cobros futuros en la pasarela: en una fecha (fin del mes pagado), al momento, o deshace la cancelación. */
export async function stopCharges(subId: string, at: Date | "ahora" | null) {
  const c = await recurringCheckout(subId);
  if (!c) return { ok: true as const, note: "sin cobro recurrente" };
  try {
    await providerFor(c.provider).scheduleCancel(c.checkoutId!, at);
    return { ok: true as const };
  } catch (e) {
    console.error("detener cobros", e);
    return { ok: false as const, note: e instanceof Error ? e.message : String(e) };
  }
}

/** Mensualidades que faltan por cobrar antes de la fecha de fin (0 si termina con el mes en curso). */
export function pendingCharges(startedAt: Date | null, cancelAt: Date, now = new Date()) {
  if (!startedAt) return 0;
  let period = currentPeriod(startedAt, now);
  let n = 0;
  while (period.end < cancelAt && n < 24) {
    period = currentPeriod(startedAt, period.end);
    n++;
  }
  return n;
}

// Último día del plan: la fecha de fin es la medianoche en que empezaría el mes siguiente.
const fecha = (d: Date) => new Date(d.getTime() - 1).toLocaleDateString("es-GT", { timeZone: "America/Guatemala", dateStyle: "long" });

/** Lo que verá el cliente antes de confirmar. */
export async function previewCancellation(subId: string) {
  const [sub] = await db.select().from(subscriptions).where(eq(subscriptions.id, subId)).limit(1);
  if (!sub) return null;
  const [facts, annual, matters] = await Promise.all([litigationFacts(sub.id, sub.planId), paidAnnually(sub.id, sub.planId), openPlanMatters(sub.id)]);
  const { extras, ...rule } = facts;
  const plan = cancellationPlan({ status: sub.status, startedAt: sub.startedAt, annual, ...rule });
  return { sub, matters, plan, extras: plan.kind === "programada" && plan.revision ? extras : [], litigationWorked: facts.litigationWorked };
}

export async function requestCancellation(subId: string, actor: string, opts: { acceptedMatters?: boolean } = {}): Promise<{ error: string } | { plan: CancelPlan }> {
  const pre = await previewCancellation(subId);
  if (!pre) return { error: "No encontramos tu plan." };
  const { sub, plan, matters, extras, litigationWorked } = pre;
  if (plan.kind === "programada" && matters.length > 0 && !opts.acceptedMatters) return { error: "Marca la casilla sobre tus asuntos abiertos para continuar." };
  if (sub.status === "cancelada") return { error: "Tu plan ya está cancelado." };
  if (sub.cancelAt || sub.cancelReview) return { error: "Ya pediste cancelar tu plan." };
  const now = new Date();
  const [planRow] = await db.select({ name: subscriptionPlans.name }).from(subscriptionPlans).where(eq(subscriptionPlans.id, sub.planId)).limit(1);
  const planName = planRow?.name ?? "";

  let stop: Awaited<ReturnType<typeof stopCharges>> = { ok: true };
  if (plan.kind === "inmediata") {
    await db.update(subscriptions).set({ status: "cancelada", endedAt: now, cancelRequestedAt: now, updatedAt: now }).where(eq(subscriptions.id, sub.id));
  } else {
    stop = await stopCharges(sub.id, plan.endsAt);
    await db
      .update(subscriptions)
      .set({ cancelAt: plan.endsAt, cancelReview: plan.revision, cancelRequestedAt: now, updatedAt: now })
      .where(eq(subscriptions.id, sub.id));
  }
  const endsAtIso = plan.kind === "programada" ? plan.endsAt.toISOString() : now.toISOString();
  await db.insert(auditLog).values({
    entity: "subscription",
    entityId: sub.id,
    action: "cancelacion_pedida",
    actor,
    data: {
      tipo: plan.kind,
      termina: endsAtIso,
      mensualidades_pendientes: plan.kind === "programada" ? plan.pendientes : 0,
      anual: plan.kind === "programada" && plan.anual,
      revision_monto: plan.kind === "programada" && plan.revision,
      litigio_trabajado: litigationWorked,
      cupos_anuales_usados: extras,
      asuntos_abiertos: matters.map((m) => m.reference),
      acepto_aviso_asuntos: matters.length > 0 ? !!opts.acceptedMatters : null,
      cobros_detenidos: stop.ok,
      nota: "note" in stop ? stop.note : null,
    },
  });
  const endsAt = plan.kind === "programada" ? fecha(plan.endsAt) : now.toLocaleDateString("es-GT", { timeZone: "America/Guatemala", dateStyle: "long" });
  const info = {
    planName,
    endsAt,
    review: plan.kind === "programada" && plan.revision && litigationWorked,
    extras,
    pendientes: plan.kind === "programada" ? plan.pendientes : 0,
    anual: plan.kind === "programada" && plan.anual,
    matters: plan.kind === "programada" ? matters.map((m) => `${m.reference} · ${m.serviceName}`) : [],
  };
  await queueEmails([
    { kind: "plan_cancelacion", to: sub.contactEmail, ...templates.planCancelacion({ name: sub.contactName, ...info }) },
    ...(await adminEmails()).map((to) => ({
      kind: "plan_cancelacion",
      to,
      ...templates.planCancelacionFirma({ ...info, clientName: sub.contactName, clientId: sub.clientId, chargesStopped: stop.ok }),
    })),
  ]).catch((e) => console.error("aviso de cancelación", e));
  return { plan };
}

/** El cliente se arrepiente antes de la fecha de fin: el plan sigue y se reanudan los cobros. */
export async function undoCancellation(subId: string, actor: string): Promise<{ error: string } | { ok: true }> {
  const [sub] = await db.select().from(subscriptions).where(eq(subscriptions.id, subId)).limit(1);
  if (!sub || sub.status === "cancelada") return { error: "Tu plan ya terminó. Puedes contratar uno nuevo." };
  if (!sub.cancelAt && !sub.cancelReview) return { error: "Tu plan no tiene una cancelación pendiente." };
  const stop = sub.cancelAt && !(await paidAnnually(sub.id, sub.planId)) ? await stopCharges(sub.id, null) : { ok: true as const };
  if (!stop.ok) return { error: "No pudimos reanudar los cobros con la pasarela. Escríbenos y lo arreglamos." };
  const now = new Date();
  await db.update(subscriptions).set({ cancelAt: null, cancelReview: false, cancelRequestedAt: null, updatedAt: now }).where(eq(subscriptions.id, sub.id));
  await db.insert(auditLog).values({ entity: "subscription", entityId: sub.id, action: "cancelacion_retirada", actor, data: {} });
  await queueEmails(
    (await adminEmails()).map((to) => ({ kind: "plan_cancelacion", to, ...templates.planSigueFirma({ clientName: sub.contactName, clientId: sub.clientId }) })),
  ).catch((e) => console.error("aviso de plan que sigue", e));
  return { ok: true };
}

/** Lo corre el cron diario: cierra los planes cuya fecha de fin ya pasó. */
export async function finishDueCancellations(now = new Date()) {
  const due = await db.select().from(subscriptions).where(and(inArray(subscriptions.status, ["activa", "pausada"])));
  let n = 0;
  for (const s of due) {
    if (!s.cancelAt || s.cancelAt > now) continue;
    await db.update(subscriptions).set({ status: "cancelada", endedAt: s.cancelAt, updatedAt: now }).where(and(eq(subscriptions.id, s.id), eq(subscriptions.status, s.status)));
    await db.insert(auditLog).values({ entity: "subscription", entityId: s.id, action: "cancelar", actor: "sistema:fin-de-plan", data: { de: s.status } });
    n++;
  }
  return n;
}
