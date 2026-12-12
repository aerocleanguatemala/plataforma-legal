"use server";

import { refresh } from "next/cache";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { conflictChecks, db, documents, requestEvents, requestNotes, serviceCategories, serviceRequests, services, user } from "@/db";
import type { FormState } from "@/components/action-form";
import { findConflicts } from "@/lib/conflicts";
import { conflictGate } from "@/lib/requests/conflict-gate";
import { knownPartiesExcept, termsFor } from "@/lib/requests/admin-data";
import { isLitigationCategory } from "@/db/data/rubros";
import { STATUSES } from "@/lib/requests/status";
import { requireRequestAccess } from "@/lib/access";
import { WORD_BLOCKED, WORD_MIME, deliverToClient } from "@/lib/firm-documents";
import { actorOf, isStaffRole, requireStaffAction } from "@/lib/staff";
import { queueEmails } from "@/lib/email/send";
import { templates } from "@/lib/email/templates";
import { STATUS_LABELS } from "@/lib/requests/status";
import type { ServiceRequest } from "@/db/schema";

/** Aviso al cliente, solo si tiene cuenta (sin cuenta no puede ver el portal). */
async function notifyClient(r: ServiceRequest, kind: string, what: string) {
  if (!r.userId) return;
  try {
    await queueEmails([{ kind, to: r.contactEmail, requestId: r.id, ...templates.novedad({ name: r.contactName, reference: r.reference, what }) }]);
  } catch (e) {
    console.error("aviso al cliente", e);
  }
}

const done = (ok: string): FormState => ({ ok, nonce: Date.now() });

async function loadRequest(id: string) {
  const [row] = await db
    .select({ r: serviceRequests, categorySlug: serviceCategories.slug })
    .from(serviceRequests)
    .innerJoin(services, eq(serviceRequests.serviceId, services.id))
    .innerJoin(serviceCategories, eq(services.categoryId, serviceCategories.id))
    .where(eq(serviceRequests.id, id))
    .limit(1);
  return row ?? null;
}

const statusSchema = z.object({
  id: z.uuid(),
  status: z.enum(STATUSES),
  message: z.string().trim().max(4000).optional().default(""),
});

/** Cambia el estado. Si se escribe un mensaje, el cliente lo ve en su portal. */
export async function changeStatus(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction();
  const parsed = statusSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: "Datos inválidos." };
  const { id, status, message } = parsed.data;
  await requireRequestAccess(staff, id);

  const row = await loadRequest(id);
  if (!row) return { error: "La solicitud no existe." };
  if (row.r.status === status && !message) return { error: "La solicitud ya está en ese estado." };

  const [latest] = await db
    .select({ result: conflictChecks.result })
    .from(conflictChecks)
    .where(eq(conflictChecks.requestId, id))
    .orderBy(desc(conflictChecks.createdAt))
    .limit(1);
  const blocked = conflictGate({
    isLitigation: isLitigationCategory(row.categorySlug),
    to: status,
    latestResult: latest?.result ?? null,
  });
  if (blocked) return { error: blocked };

  await db.transaction(async (tx) => {
    if (row.r.status !== status) {
      await tx.update(serviceRequests).set({ status, updatedAt: new Date() }).where(eq(serviceRequests.id, id));
      await tx.insert(requestEvents).values({
        requestId: id,
        type: "estado_cambiado",
        actor: actorOf(staff),
        data: { de: row.r.status, a: status },
      });
    }
    if (message) {
      await tx.insert(requestNotes).values({
        requestId: id,
        authorId: staff.id,
        authorName: staff.name,
        visibility: "cliente",
        body: message,
      });
    }
  });
  if (row.r.status !== status || message) {
    const parts = [
      ...(row.r.status !== status ? [`Tu solicitud pasó a "${STATUS_LABELS[status]}".`] : []),
      ...(message ? ["Tienes un mensaje nuevo de tu abogado."] : []),
    ];
    await notifyClient(row.r, "estado", parts.join(" "));
  }
  refresh();
  return done(message ? "Estado guardado y mensaje enviado al portal del cliente." : "Estado guardado.");
}

const assignSchema = z.object({ id: z.uuid(), assignee: z.string().max(64) });

export async function assignRequest(_prev: FormState, fd: FormData): Promise<FormState> {
  // Solo los administradores asignan o reasignan casos.
  const staff = await requireStaffAction({ adminOnly: true });
  const parsed = assignSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: "Datos inválidos." };
  const { id, assignee } = parsed.data;

  let assigneeName: string | null = null;
  let assigneeEmail: string | null = null;
  if (assignee) {
    const [u] = await db.select({ name: user.name, role: user.role, email: user.email }).from(user).where(eq(user.id, assignee)).limit(1);
    if (!u || !isStaffRole(u.role)) return { error: "Esa persona no es parte de la firma." };
    assigneeName = u.name;
    assigneeEmail = u.email;
  }
  const row = await loadRequest(id);
  if (!row) return { error: "La solicitud no existe." };
  if ((row.r.assignedTo ?? "") === assignee) return { error: "Ya está asignada así." };

  await db.transaction(async (tx) => {
    await tx.update(serviceRequests).set({ assignedTo: assignee || null, updatedAt: new Date() }).where(eq(serviceRequests.id, id));
    await tx.insert(requestEvents).values({
      requestId: id,
      type: "asignada",
      actor: actorOf(staff),
      data: { a: assigneeName ?? "Sin asignar" },
    });
  });
  if (assigneeEmail && assignee !== staff.id) {
    const [svc] = await db.select({ name: services.name }).from(services).where(eq(services.id, row.r.serviceId)).limit(1);
    await queueEmails([
      { kind: "asignada", to: assigneeEmail, requestId: id, ...templates.asignada({ name: assigneeName!, reference: row.r.reference, serviceName: svc?.name ?? "" }) },
    ]).catch((e) => console.error("aviso de asignación", e));
  }
  refresh();
  return done(assigneeName ? `Asignada a ${assigneeName}.` : "Quedó sin asignar.");
}

const noteSchema = z.object({
  id: z.uuid(),
  visibility: z.enum(["interna", "cliente"]),
  body: z.string().trim().min(2, "Escribe la nota.").max(4000),
});

export async function addNote(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction();
  const parsed = noteSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { id, visibility, body } = parsed.data;
  await requireRequestAccess(staff, id);
  const row = await loadRequest(id);
  if (!row) return { error: "La solicitud no existe." };
  await db.insert(requestNotes).values({ requestId: id, authorId: staff.id, authorName: staff.name, visibility, body });
  if (visibility === "cliente") await notifyClient(row.r, "mensaje", "Tienes un mensaje nuevo de tu abogado.");
  refresh();
  return done(visibility === "cliente" ? "Mensaje enviado al portal del cliente." : "Nota interna guardada.");
}

const checkSchema = z.object({
  id: z.uuid(),
  extra: z.string().max(2000).optional().default(""),
  result: z.enum(["sin_conflicto", "posible_conflicto", "conflicto"]),
  notes: z.string().trim().max(4000).optional().default(""),
});

/** Guarda la revisión de conflictos. Las coincidencias se recalculan aquí, no se confía en el navegador. */
export async function saveConflictCheck(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction();
  const parsed = checkSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: "Elige la conclusión de la revisión." };
  const { id, extra, result, notes } = parsed.data;
  await requireRequestAccess(staff, id);
  const row = await loadRequest(id);
  if (!row) return { error: "La solicitud no existe." };

  const terms = termsFor(row.r, extra);
  const matches = findConflicts(terms, await knownPartiesExcept(id));
  if (result === "sin_conflicto" && matches.some((m) => m.severity === "alta") && notes.length < 10) {
    return { error: "Hay coincidencias de alerta. Explica en las notas por qué no son conflicto." };
  }
  await db.transaction(async (tx) => {
    await tx.insert(conflictChecks).values({
      requestId: id,
      performedBy: staff.id,
      performedByName: staff.name,
      terms: terms.map((t) => `${t.role}: ${t.name}`),
      matches,
      result,
      notes: notes || null,
    });
    await tx.insert(requestEvents).values({
      requestId: id,
      type: "conflictos_revisados",
      actor: actorOf(staff),
      data: { resultado: result, coincidencias: matches.length },
    });
  });
  refresh();
  return done("Revisión de conflictos guardada.");
}

const shareSchema = z.object({ docId: z.uuid(), visible: z.enum(["1", "0"]) });

/** Comparte u oculta en el portal un documento que generó o subió la firma. Los del cliente siempre los ve él. */
export async function setDocumentVisibility(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction();
  const parsed = shareSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: "Datos inválidos." };
  const visible = parsed.data.visible === "1";
  const [doc] = await db.select().from(documents).where(eq(documents.id, parsed.data.docId)).limit(1);
  if (!doc) return { error: "El documento no existe." };
  await requireRequestAccess(staff, doc.requestId);
  if (!doc.uploadedBy.startsWith("firma:")) return { error: "Los documentos que subió el cliente siempre están en su portal." };
  if (visible && doc.mimeType === WORD_MIME) return { error: WORD_BLOCKED };
  if (doc.visibleToClient === visible) return { error: visible ? "Ya está compartido." : "Ya está oculto." };

  await db.transaction(async (tx) => {
    await tx.update(documents).set({ visibleToClient: visible }).where(eq(documents.id, doc.id));
    await tx.insert(requestEvents).values({
      requestId: doc.requestId,
      // "documento" se muestra en el historial del portal; "documento_ocultado" es interno.
      type: visible ? "documento" : "documento_ocultado",
      actor: actorOf(staff),
      data: { fileName: doc.fileName, documentId: doc.id },
    });
  });
  if (visible) {
    const [r] = await db.select().from(serviceRequests).where(eq(serviceRequests.id, doc.requestId)).limit(1);
    if (r) await notifyClient(r, "documento", "Compartimos un documento contigo.");
  }
  refresh();
  return done(visible ? "Compartido: el cliente ya lo ve en su portal." : "Oculto para el cliente.");
}

/** Subir un documento para el cliente (PDF o imagen), con nombre, mensaje, marca de agua opcional y aviso por correo. */
export async function uploadForClient(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction();
  const parsed = z
    .object({
      requestId: z.uuid(),
      title: z.string().trim().min(3, "Escribe cómo se llama el documento (lo ve el cliente).").max(160),
      message: z.string().trim().max(1000).optional().default(""),
    })
    .safeParse({ requestId: fd.get("requestId"), title: fd.get("title"), message: fd.get("message") ?? "" });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  await requireRequestAccess(staff, parsed.data.requestId);
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Elige el archivo." };
  const res = await deliverToClient({
    requestId: parsed.data.requestId,
    actor: actorOf(staff),
    file,
    title: parsed.data.title,
    message: parsed.data.message,
    watermark: fd.get("watermark") === "on",
    notify: fd.get("notify") === "on",
  });
  if ("error" in res) return { error: res.error };
  refresh();
  return { ok: "Listo: el cliente ya lo ve en su portal.", nonce: Date.now() };
}
