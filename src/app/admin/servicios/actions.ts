"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { z } from "zod";
import { db, services, serviceAreas, auditLog } from "@/db";
import { actorOf, requireStaffAction } from "@/lib/staff";
import { CATALOG_TAG } from "@/lib/catalog";
import { computeQuote } from "@/lib/quote/engine";
import { pricingConfigSchema, priceLineSchema, questionSchema } from "@/lib/quote/types";

export type SaveState = { ok?: boolean; error?: string; savedAt?: string };

const lines = (v: FormDataEntryValue | null) =>
  String(v ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

const formSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(3).max(200),
  summary: z.string().trim().min(10, "El resumen es muy corto").max(300),
  description: z.string().trim().min(10, "La descripción es muy corta").max(4000),
  estimatedTime: z.string().trim().min(2).max(120),
  areaId: z.uuid(),
  pricingType: z.enum(["fixed", "variable", "custom"]),
  terms: z.string().trim().max(4000),
  internalNotes: z.string().trim().max(4000),
  recommendation: z.string().trim().max(40),
});

export async function saveService(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const actor = await requireStaffAction({ adminOnly: true });

  const parsed = formSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const i = parsed.error.issues[0];
    return { error: `${String(i.path[0])}: ${i.message}` };
  }
  const f = parsed.data;

  // Precio: líneas base desde el editor y preguntas (JSON avanzado).
  let base, questions;
  try {
    base = z.array(priceLineSchema).parse(JSON.parse(String(formData.get("baseLines") ?? "[]")));
  } catch {
    return { error: "Revisa las líneas de precio: cada una necesita concepto y monto válido." };
  }
  try {
    const raw = String(formData.get("questions") ?? "").trim();
    questions = z.array(questionSchema).parse(raw ? JSON.parse(raw) : []);
  } catch (e) {
    const msg = e instanceof z.ZodError ? e.issues[0]?.message : "JSON inválido";
    return { error: `Revisa las preguntas del cotizador: ${msg}` };
  }

  const [area] = await db.select().from(serviceAreas).where(eq(serviceAreas.id, f.areaId));
  if (!area) return { error: "Área no válida." };

  const [before] = await db.select().from(services).where(eq(services.id, f.id));
  if (!before) return { error: "Servicio no encontrado." };
  const prev = pricingConfigSchema.parse(before.pricing);

  const pricing = pricingConfigSchema.parse({ ...prev, type: f.pricingType, base, questions });
  if (pricing.type !== "custom" && pricing.base.length === 0 && pricing.questions.every((q) => q.type === "text")) {
    return { error: "Un servicio de precio fijo o variable necesita al menos una línea de precio." };
  }
  try {
    computeQuote(pricing, {});
  } catch (e) {
    return { error: (e as Error).message };
  }

  const flag = (k: string) => formData.get(k) === "on";
  const updated = {
    name: f.name,
    summary: f.summary,
    description: f.description,
    estimatedTime: f.estimatedTime,
    categoryId: area.categoryId,
    areaId: area.id,
    pricingType: pricing.type,
    pricing,
    scope: lines(formData.get("scope")),
    deliverables: lines(formData.get("deliverables")),
    requirements: lines(formData.get("requirements")),
    excluded: lines(formData.get("excluded")),
    terms: f.terms,
    internalNotes: f.internalNotes || null,
    recommendation: f.recommendation || null,
    active: flag("active"),
    isDraft: flag("isDraft"),
    priceConfirmed: flag("priceConfirmed"),
    requiresNotary: flag("requiresNotary"),
    requiresRegistry: flag("requiresRegistry"),
    requiresLawyerReview: flag("requiresLawyerReview"),
    updatedAt: new Date(),
  };

  const changed = Object.keys(updated).filter(
    (k) => k !== "updatedAt" && JSON.stringify(before[k as keyof typeof before]) !== JSON.stringify(updated[k as keyof typeof updated]),
  );

  await db.transaction(async (tx) => {
    await tx.update(services).set(updated).where(eq(services.id, f.id));
    if (changed.length) {
      await tx.insert(auditLog).values({
        entity: "service",
        entityId: f.id,
        action: "actualizado",
        actor: actorOf(actor),
        data: {
          campos: changed,
          ...(changed.includes("pricing") ? { precioAntes: before.pricing, precioDespues: pricing } : {}),
        },
      });
    }
  });

  updateTag(CATALOG_TAG);
  return { ok: true, savedAt: new Date().toISOString() };
}
