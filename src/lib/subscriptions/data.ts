import "server-only";
import { and, asc, eq, inArray, ne, sql } from "drizzle-orm";
import { creditUses, db, planAllowances, serviceRequests, services, subscriptionPlans, subscriptions } from "@/db";
import type { PlanAllowance, Subscription, SubscriptionPlan } from "@/db/schema";
import { currentPeriod, periodOf, type AllowanceUse } from "./period";

export const SUBSCRIPTION_STATUS_LABELS = {
  solicitada: "Solicitada",
  activa: "Activa",
  pausada: "Pausada",
  cancelada: "Cancelada",
} as const;

export type PlanWithAllowances = SubscriptionPlan & { allowances: (PlanAllowance & { serviceNames: string[] })[] };

async function withAllowances(plans: SubscriptionPlan[]): Promise<PlanWithAllowances[]> {
  if (plans.length === 0) return [];
  const rows = await db
    .select()
    .from(planAllowances)
    .where(inArray(planAllowances.planId, plans.map((p) => p.id)))
    .orderBy(asc(planAllowances.sortOrder));
  const ids = [...new Set(rows.flatMap((r) => r.serviceIds))];
  const names = ids.length
    ? new Map((await db.select({ id: services.id, name: services.name }).from(services).where(inArray(services.id, ids))).map((s) => [s.id, s.name]))
    : new Map<string, string>();
  return plans.map((p) => ({
    ...p,
    allowances: rows
      .filter((r) => r.planId === p.id)
      .map((r) => ({ ...r, serviceNames: r.serviceIds.map((id) => names.get(id)).filter((n): n is string => !!n) })),
  }));
}

export async function getPublicPlans() {
  const plans = await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.active, true)).orderBy(asc(subscriptionPlans.sortOrder));
  return withAllowances(plans);
}

export async function getAllPlans() {
  return withAllowances(await db.select().from(subscriptionPlans).orderBy(asc(subscriptionPlans.sortOrder), asc(subscriptionPlans.name)));
}

export async function getPlan(by: { id: string } | { slug: string }) {
  const [p] = await db
    .select()
    .from(subscriptionPlans)
    .where("id" in by ? eq(subscriptionPlans.id, by.id) : eq(subscriptionPlans.slug, by.slug))
    .limit(1);
  return p ? (await withAllowances([p]))[0] : null;
}

export type SubscriptionView = {
  sub: Subscription;
  plan: PlanWithAllowances;
  period: ReturnType<typeof currentPeriod> | null;
  allowances: (AllowanceUse & { serviceNames: string[] })[];
};

async function view(sub: Subscription | undefined): Promise<SubscriptionView | null> {
  if (!sub) return null;
  const plan = await getPlan({ id: sub.planId });
  if (!plan) return null;
  const period = sub.startedAt && sub.status !== "solicitada" ? currentPeriod(sub.startedAt) : null;
  // Cada crédito cuenta en su propio periodo: mensual o anual.
  const used = new Map<string, number>();
  if (sub.startedAt && period) {
    for (const a of plan.allowances) {
      const p = periodOf(sub.startedAt, a.period);
      const [{ n }] = await db
        .select({ n: sql<number>`count(*)::int` })
        .from(creditUses)
        .where(and(eq(creditUses.subscriptionId, sub.id), eq(creditUses.allowanceId, a.id), eq(creditUses.periodStart, p.start)));
      used.set(a.id, n);
    }
  }
  return {
    sub,
    plan,
    period,
    allowances: plan.allowances.map((a) => ({
      id: a.id,
      name: a.name,
      quantity: a.quantity,
      serviceIds: a.serviceIds,
      serviceNames: a.serviceNames,
      used: used.get(a.id) ?? 0,
      period: a.period,
    })),
  };
}

/** Suscripción vigente (no cancelada) de un cliente del CRM. */
export async function getOpenSubscriptionForClient(clientId: string) {
  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(and(eq(subscriptions.clientId, clientId), ne(subscriptions.status, "cancelada")))
    .limit(1);
  return view(sub);
}

/** Suscripción vigente que pidió este usuario del portal. */
export async function getOpenSubscriptionForUser(userId: string) {
  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(and(eq(subscriptions.userId, userId), ne(subscriptions.status, "cancelada")))
    .limit(1);
  return view(sub);
}

/** Solicitudes cubiertas por la suscripción (más recientes primero). */
export async function getCreditHistory(subscriptionId: string) {
  return db
    .select({
      reference: serviceRequests.reference,
      serviceName: services.name,
      allowanceName: planAllowances.name,
      periodStart: creditUses.periodStart,
      createdAt: creditUses.createdAt,
    })
    .from(creditUses)
    .innerJoin(serviceRequests, eq(creditUses.requestId, serviceRequests.id))
    .innerJoin(services, eq(serviceRequests.serviceId, services.id))
    .innerJoin(planAllowances, eq(creditUses.allowanceId, planAllowances.id))
    .where(eq(creditUses.subscriptionId, subscriptionId))
    .orderBy(sql`${creditUses.createdAt} desc`);
}

/** Crédito aplicado a una solicitud, si lo hay. */
export async function getCreditForRequest(requestId: string) {
  const [row] = await db
    .select({ id: creditUses.id, allowanceName: planAllowances.name, planName: subscriptionPlans.name, createdAt: creditUses.createdAt, actor: creditUses.actor })
    .from(creditUses)
    .innerJoin(planAllowances, eq(creditUses.allowanceId, planAllowances.id))
    .innerJoin(subscriptionPlans, eq(planAllowances.planId, subscriptionPlans.id))
    .where(eq(creditUses.requestId, requestId))
    .limit(1);
  return row ?? null;
}
