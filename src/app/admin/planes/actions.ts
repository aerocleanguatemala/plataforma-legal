"use server";

import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { and, eq, inArray, notInArray } from "drizzle-orm";
import { z } from "zod";
import { auditLog, creditUses, db, planAllowances, services, subscriptionPlans } from "@/db";
import { slugify } from "@/lib/slug";
import { actorOf, requireStaffAction } from "@/lib/staff";

export type PlanState = { error?: string; ok?: string };

const allowanceSchema = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(2, "Cada crédito necesita un nombre.").max(120),
  quantity: z.number().int().min(1).max(999).nullable(),
  period: z.enum(["mes", "año"]).optional().default("mes"),
  serviceIds: z.array(z.uuid()).min(1, "Cada crédito debe cubrir al menos un servicio.").max(200),
});

const schema = z.object({
  id: z.string(),
  name: z.string().trim().min(2, "Escribe el nombre del plan.").max(80),
  description: z.string().trim().max(600),
  price: z
    .string()
    .trim()
    .regex(/^(\d{1,6}(\.\d{1,2})?)?$/, "Precio inválido: usa números, por ejemplo 1500 o 1500.50.")
    .transform((v) => (v ? Math.round(Number(v) * 100) : null)),
  features: z.string().max(3000).transform((v) => v.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 20)),
  restrictions: z.string().max(3000).optional().default("").transform((v) => v.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 20)),
  isDraft: z.literal("on").optional().transform(Boolean),
  active: z.literal("on").optional().transform(Boolean),
  sortOrder: z.coerce.number().int().min(0).max(999),
  allowances: z.string().transform((v, ctx) => {
    try {
      return JSON.parse(v) as unknown;
    } catch {
      ctx.addIssue({ code: "custom", message: "Créditos inválidos." });
      return z.NEVER;
    }
  }).pipe(z.array(allowanceSchema).max(20)),
});

/** Crea o actualiza un plan y sus créditos. Un crédito ya usado no se puede borrar (queda en el historial del cliente). */
export async function savePlan(_prev: PlanState, fd: FormData): Promise<PlanState> {
  const staff = await requireStaffAction({ adminOnly: true });
  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { id, allowances, ...data } = parsed.data;

  const ids = [...new Set(allowances.flatMap((a) => a.serviceIds))];
  if (ids.length) {
    const found = await db.select({ id: services.id }).from(services).where(inArray(services.id, ids));
    if (found.length !== ids.length) return { error: "Algún servicio elegido ya no existe." };
  }

  let planId = id;
  if (id === "nuevo") {
    const slug = slugify(data.name).slice(0, 70) || "plan";
    const [exists] = await db.select({ id: subscriptionPlans.id }).from(subscriptionPlans).where(eq(subscriptionPlans.slug, slug)).limit(1);
    if (exists) return { error: "Ya existe un plan con ese nombre." };
    const [created] = await db
      .insert(subscriptionPlans)
      .values({ slug, name: data.name, description: data.description, priceMonthly: data.price, features: data.features, restrictions: data.restrictions, isDraft: data.isDraft, active: data.active, sortOrder: data.sortOrder })
      .returning({ id: subscriptionPlans.id });
    planId = created.id;
  } else {
    if (!z.uuid().safeParse(id).success) return { error: "Plan inválido." };
    const [before] = await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.id, id)).limit(1);
    if (!before) return { error: "El plan no existe." };
  }

  const keep = allowances.map((a) => a.id).filter((x): x is string => !!x);
  const removed = await db
    .select({ id: planAllowances.id, name: planAllowances.name })
    .from(planAllowances)
    .where(and(eq(planAllowances.planId, planId), keep.length ? notInArray(planAllowances.id, keep) : undefined));
  if (removed.length) {
    const [used] = await db.select({ id: creditUses.id }).from(creditUses).where(inArray(creditUses.allowanceId, removed.map((r) => r.id))).limit(1);
    if (used) return { error: `No se puede quitar un crédito que ya usaron clientes (${removed.map((r) => r.name).join(", ")}). Ponle cantidad 1 o crea un plan nuevo.` };
  }

  await db.transaction(async (tx) => {
    if (id !== "nuevo") {
      await tx
        .update(subscriptionPlans)
        .set({ name: data.name, description: data.description, priceMonthly: data.price, features: data.features, restrictions: data.restrictions, isDraft: data.isDraft, active: data.active, sortOrder: data.sortOrder, updatedAt: new Date() })
        .where(eq(subscriptionPlans.id, planId));
    }
    if (removed.length) await tx.delete(planAllowances).where(inArray(planAllowances.id, removed.map((r) => r.id)));
    for (const [i, a] of allowances.entries()) {
      const values = { name: a.name, quantity: a.quantity, period: a.period, serviceIds: a.serviceIds, sortOrder: i };
      if (a.id) await tx.update(planAllowances).set(values).where(and(eq(planAllowances.id, a.id), eq(planAllowances.planId, planId)));
      else await tx.insert(planAllowances).values({ ...values, planId });
    }
    await tx.insert(auditLog).values({
      entity: "plan",
      entityId: planId,
      action: id === "nuevo" ? "creado" : "editado",
      actor: actorOf(staff),
      data: { ...data, creditos: allowances.map((a) => ({ nombre: a.name, cantidad: a.quantity, servicios: a.serviceIds.length })) },
    });
  });
  updateTag("planes");
  if (id === "nuevo") redirect(`/admin/planes/${planId}`);
  refresh();
  return { ok: "Plan guardado." };
}
