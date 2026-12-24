"use server";

import { refresh } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { caseDeadlines, caseFiles, db, requestEvents, serviceRequests, user } from "@/db";
import type { FormState } from "@/components/action-form";
import { parseDue } from "@/lib/cases/dates";
import { requireRequestAccess } from "@/lib/access";
import { actorOf, isStaffRole, requireStaffAction } from "@/lib/staff";

const done = (ok: string): FormState => ({ ok, nonce: Date.now() });
const txt = (max: number) => z.string().trim().max(max).optional().default("");

const fileSchema = z.object({
  requestId: z.uuid(),
  caseNumber: txt(80),
  court: txt(200),
  stage: txt(200),
  opposingCounsel: txt(200),
  stageVisibleToClient: z.literal("on").optional().transform(Boolean),
});

export async function saveCaseFile(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction();
  const parsed = fileSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: "Datos inválidos." };
  const { requestId, ...data } = parsed.data;
  await requireRequestAccess(staff, requestId);
  const [r] = await db.select({ id: serviceRequests.id }).from(serviceRequests).where(eq(serviceRequests.id, requestId)).limit(1);
  if (!r) return { error: "La solicitud no existe." };
  const [before] = await db.select().from(caseFiles).where(eq(caseFiles.requestId, requestId)).limit(1);
  await db.transaction(async (tx) => {
    const values = { ...data, updatedBy: actorOf(staff), updatedAt: new Date() };
    await tx.insert(caseFiles).values({ requestId, ...values }).onConflictDoUpdate({ target: caseFiles.requestId, set: values });
    if ((before?.stage ?? "") !== data.stage && data.stage) {
      // "etapa" se muestra al cliente solo si la etapa es visible
      await tx.insert(requestEvents).values({
        requestId,
        type: data.stageVisibleToClient ? "etapa" : "etapa_interna",
        actor: actorOf(staff),
        data: { etapa: data.stage },
      });
    }
  });
  refresh();
  return done("Expediente guardado.");
}

const deadlineSchema = z.object({
  requestId: z.uuid(),
  kind: z.enum(["audiencia", "plazo", "diligencia", "otro"]),
  title: z.string().trim().min(3, "Describe la audiencia o el plazo.").max(200),
  date: z.string(),
  time: z.string().optional().default(""),
  location: txt(200),
  responsibleId: z.string().max(64).optional().default(""),
  visibleToClient: z.literal("on").optional().transform(Boolean),
  notes: txt(2000),
});

export async function addDeadline(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction();
  const parsed = deadlineSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { requestId, date, time, responsibleId, ...data } = parsed.data;
  await requireRequestAccess(staff, requestId);
  const due = parseDue(date, time);
  if (!due) return { error: "Fecha u hora inválida." };
  if (responsibleId) {
    const [u] = await db.select({ role: user.role }).from(user).where(eq(user.id, responsibleId)).limit(1);
    if (!u || !isStaffRole(u.role)) return { error: "El responsable debe ser parte de la firma." };
  }
  const [r] = await db.select({ id: serviceRequests.id }).from(serviceRequests).where(eq(serviceRequests.id, requestId)).limit(1);
  if (!r) return { error: "La solicitud no existe." };
  await db.transaction(async (tx) => {
    await tx.insert(caseDeadlines).values({ requestId, ...data, ...due, responsibleId: responsibleId || null, createdBy: actorOf(staff) });
    await tx.insert(requestEvents).values({ requestId, type: "plazo_agregado", actor: actorOf(staff), data: { titulo: data.title, fecha: due.dueAt.toISOString() } });
  });
  refresh();
  return done(due.dueAt < new Date() ? "Guardado. Ojo: la fecha ya pasó." : "Guardado en la agenda.");
}

const statusSchema = z.object({ id: z.uuid(), op: z.enum(["cumplido", "cancelado", "pendiente", "mostrar", "ocultar"]) });

export async function updateDeadline(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction();
  const parsed = statusSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: "Datos inválidos." };
  const { id, op } = parsed.data;
  const [d] = await db.select().from(caseDeadlines).where(eq(caseDeadlines.id, id)).limit(1);
  if (!d) return { error: "No existe." };
  await requireRequestAccess(staff, d.requestId);
  const set =
    op === "mostrar" || op === "ocultar"
      ? { visibleToClient: op === "mostrar" }
      : { status: op, completedAt: op === "cumplido" ? new Date() : null };
  await db.transaction(async (tx) => {
    await tx.update(caseDeadlines).set(set).where(eq(caseDeadlines.id, id));
    if (op === "cumplido" || op === "cancelado") {
      await tx.insert(requestEvents).values({ requestId: d.requestId, type: `plazo_${op}`, actor: actorOf(staff), data: { titulo: d.title } });
    }
  });
  refresh();
  return done("Actualizado.");
}
