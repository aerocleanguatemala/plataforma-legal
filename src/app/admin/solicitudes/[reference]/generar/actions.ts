"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, documents, documentTemplates, requestEvents, serviceRequests } from "@/db";
import { requireRequestAccess } from "@/lib/access";
import { actorOf, requireStaffAction } from "@/lib/staff";
import { putFile, cleanFileName } from "@/lib/storage";
import { buildDocx } from "@/lib/templates/docx";
import { renderTemplate, templateKeys } from "@/lib/templates/engine";

export type GenerateState = { error?: string };

const schema = z.object({ requestId: z.uuid(), templateId: z.uuid() });

/**
 * Genera el .docx con los datos que confirmó el abogado (los valores vienen del formulario,
 * prellenados desde la solicitud). El documento queda oculto al cliente hasta que se comparta.
 */
export async function generateDocument(_prev: GenerateState, fd: FormData): Promise<GenerateState> {
  const staff = await requireStaffAction();
  const parsed = schema.safeParse({ requestId: fd.get("requestId"), templateId: fd.get("templateId") });
  if (!parsed.success) return { error: "Datos inválidos." };
  await requireRequestAccess(staff, parsed.data.requestId);
  const { requestId, templateId } = parsed.data;

  const [[r], [t]] = await Promise.all([
    db.select().from(serviceRequests).where(eq(serviceRequests.id, requestId)).limit(1),
    db.select().from(documentTemplates).where(eq(documentTemplates.id, templateId)).limit(1),
  ]);
  if (!r || !t) return { error: "La solicitud o la plantilla ya no existe." };

  const values: Record<string, string> = {};
  for (const k of templateKeys(t.body)) {
    const v = fd.get(`v_${k}`);
    values[k] = typeof v === "string" ? v.trim().slice(0, 5000) : "";
  }
  // Los bloques {{#si clave}} pueden quedar vacíos a propósito; solo exigimos las claves que se imprimen.
  const { blocks, missing } = renderTemplate(t.body, values);
  if (missing.length > 0 && fd.get("allowMissing") !== "1") {
    return { error: `Faltan datos: ${missing.join(", ")}. Llénalos o marca "generar con espacios en blanco".` };
  }

  const draft = t.status !== "validada";
  const buf = await buildDocx(blocks, { draft, title: t.name });
  const { key, sha256 } = await putFile(buf);
  const fileName = cleanFileName(`${t.name} - ${r.reference}${draft ? " (BORRADOR)" : ""}.docx`);

  await db.transaction(async (tx) => {
    const [doc] = await tx
      .insert(documents)
      .values({
        requestId,
        uploadedBy: actorOf(staff),
        fileName,
        mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        sizeBytes: buf.length,
        sha256,
        storageKey: key,
        visibleToClient: false,
        templateId: t.id,
        templateVersion: t.version,
      })
      .returning({ id: documents.id });
    await tx.insert(requestEvents).values({
      requestId,
      type: "documento_generado",
      actor: actorOf(staff),
      data: { fileName, documentId: doc.id, plantilla: t.name, version: t.version, borrador: draft, faltantes: missing },
    });
  });
  redirect(`/admin/solicitudes/${r.reference}?generado=1#documentos`);
}
