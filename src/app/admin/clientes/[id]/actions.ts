"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, inArray, ne } from "drizzle-orm";
import { z } from "zod";
import { auditLog, clientContacts, clients, db, serviceRequests, subscriptions } from "@/db";
import type { FormState } from "@/components/action-form";
import { nameKey } from "@/lib/conflicts";
import { actorOf, requireStaffAction } from "@/lib/staff";

const done = (ok: string): FormState => ({ ok, nonce: Date.now() });
const opt = (max: number) => z.string().trim().max(max).transform((v) => v || null);

const clientSchema = z.object({
  id: z.uuid(),
  kind: z.enum(["persona", "empresa"]),
  name: z.string().trim().min(2, "Escribe el nombre").max(200),
  taxId: opt(30).refine((v) => v === null || /^[0-9A-Za-z-]{2,30}$/.test(v), "NIT inválido"),
  email: opt(200).refine((v) => v === null || z.email().safeParse(v).success, "Correo inválido"),
  phone: opt(40),
  notes: z.string().trim().max(10000),
});

export async function saveClient(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction({ adminOnly: true });
  const parsed = clientSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { id, ...data } = parsed.data;
  const [before] = await db.select().from(clients).where(eq(clients.id, id)).limit(1);
  if (!before) return { error: "El cliente no existe." };
  await db.transaction(async (tx) => {
    await tx
      .update(clients)
      .set({ ...data, email: data.email?.toLowerCase() ?? null, nameKey: nameKey(data.name) || data.name.toLowerCase(), updatedAt: new Date() })
      .where(eq(clients.id, id));
    await tx.insert(auditLog).values({ entity: "client", entityId: id, action: "actualizado", actor: actorOf(staff), data: { antes: before, despues: data } });
  });
  refresh();
  return { ok: "Datos guardados." };
}

const contactSchema = z.object({
  clientId: z.uuid(),
  name: z.string().trim().min(2, "Escribe el nombre").max(200),
  email: z.string().trim().toLowerCase().email("Correo inválido").max(200),
  phone: opt(40),
  position: opt(100),
});

export async function addContact(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireStaffAction({ adminOnly: true });
  const parsed = contactSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const res = await db.insert(clientContacts).values(parsed.data).onConflictDoNothing().returning({ id: clientContacts.id });
  if (res.length === 0) return { error: "Ese correo ya es contacto de este cliente." };
  refresh();
  return done("Contacto agregado.");
}

export async function removeContact(fd: FormData) {
  await requireStaffAction({ adminOnly: true });
  const id = z.uuid().parse(fd.get("id"));
  await db.delete(clientContacts).where(eq(clientContacts.id, id));
  refresh();
}

/**
 * Une un cliente duplicado con otro: pasa asuntos y contactos al destino y elimina el duplicado.
 * Solo administradores; queda en la bitácora.
 */
export async function mergeClient(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction({ adminOnly: true });
  const parsed = z.object({ id: z.uuid(), targetId: z.uuid("Elige el cliente con el que se une.") }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { id, targetId } = parsed.data;
  if (id === targetId) return { error: "Elige otro cliente." };
  const [src] = await db.select().from(clients).where(eq(clients.id, id)).limit(1);
  const [dst] = await db.select().from(clients).where(eq(clients.id, targetId)).limit(1);
  if (!src || !dst) return { error: "Cliente no encontrado." };
  const open = await db
    .select({ clientId: subscriptions.clientId })
    .from(subscriptions)
    .where(and(inArray(subscriptions.clientId, [id, targetId]), ne(subscriptions.status, "cancelada")));
  if (open.length > 1) return { error: "Los dos clientes tienen una suscripción vigente. Cancela una antes de unirlos." };

  await db.transaction(async (tx) => {
    await tx.update(serviceRequests).set({ clientId: targetId }).where(eq(serviceRequests.clientId, id));
    await tx.update(subscriptions).set({ clientId: targetId }).where(eq(subscriptions.clientId, id));
    const contacts = await tx.select().from(clientContacts).where(eq(clientContacts.clientId, id));
    for (const c of contacts) {
      await tx
        .insert(clientContacts)
        .values({ clientId: targetId, name: c.name, email: c.email, phone: c.phone, position: c.position })
        .onConflictDoNothing();
    }
    const notes = [dst.notes, src.notes && `Notas de ${src.name}: ${src.notes}`].filter(Boolean).join("\n\n");
    await tx
      .update(clients)
      .set({ notes, taxId: dst.taxId ?? src.taxId, email: dst.email ?? src.email, phone: dst.phone ?? src.phone, updatedAt: new Date() })
      .where(eq(clients.id, targetId));
    await tx.delete(clients).where(and(eq(clients.id, id), ne(clients.id, targetId)));
    await tx.insert(auditLog).values({ entity: "client", entityId: targetId, action: "unido", actor: actorOf(staff), data: { duplicado: src } });
  });
  redirect(`/admin/clientes/${targetId}`);
}
