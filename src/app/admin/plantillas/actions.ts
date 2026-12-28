"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { auditLog, db, documentTemplates } from "@/db";
import { slugify } from "@/lib/slug";
import { validateTemplate } from "@/lib/templates/engine";
import { actorOf, requireStaffAction } from "@/lib/staff";

export type TemplateState = { error?: string; ok?: string };

const schema = z.object({
  id: z.string(),
  name: z.string().trim().min(3, "Escribe el nombre de la plantilla").max(120),
  description: z.string().trim().max(500),
  body: z.string().trim().min(10, "La plantilla está vacía").max(100_000),
  status: z.enum(["borrador", "validada"]),
});

export async function saveTemplate(_prev: TemplateState, fd: FormData): Promise<TemplateState> {
  const staff = await requireStaffAction({ adminOnly: true });
  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { id, ...data } = parsed.data;
  const errors = validateTemplate(data.body);
  if (errors.length) return { error: errors[0] };

  if (id === "nueva") {
    const slug = slugify(data.name).slice(0, 70) || "plantilla";
    const [exists] = await db.select({ id: documentTemplates.id }).from(documentTemplates).where(eq(documentTemplates.slug, slug)).limit(1);
    if (exists) return { error: "Ya existe una plantilla con ese nombre." };
    const [created] = await db
      .insert(documentTemplates)
      .values({ ...data, slug, updatedBy: actorOf(staff) })
      .returning({ id: documentTemplates.id });
    await db.insert(auditLog).values({ entity: "template", entityId: created.id, action: "creada", actor: actorOf(staff), data: { nombre: data.name } });
    redirect(`/admin/plantillas/${created.id}`);
  }

  if (!z.uuid().safeParse(id).success) return { error: "Plantilla inválida." };
  const [before] = await db.select().from(documentTemplates).where(eq(documentTemplates.id, id)).limit(1);
  if (!before) return { error: "La plantilla no existe." };
  const bodyChanged = before.body !== data.body;
  await db.transaction(async (tx) => {
    await tx
      .update(documentTemplates)
      .set({ ...data, version: bodyChanged ? before.version + 1 : before.version, updatedBy: actorOf(staff), updatedAt: new Date() })
      .where(eq(documentTemplates.id, id));
    await tx.insert(auditLog).values({
      entity: "template",
      entityId: id,
      action: "actualizada",
      actor: actorOf(staff),
      data: { version: bodyChanged ? before.version + 1 : before.version, estadoAntes: before.status, estado: data.status, ...(bodyChanged ? { textoAntes: before.body } : {}) },
    });
  });
  refresh();
  return { ok: bodyChanged ? `Guardada como versión ${before.version + 1}.` : "Guardada." };
}
