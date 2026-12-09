"use server";

import { and, count, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db, documents, requestEvents, serviceRequests } from "@/db";
import { requireUser } from "@/lib/session";
import { MAX_FILE_BYTES, cleanFileName, detectType, putFile } from "@/lib/storage";

export type UploadState = { error?: string; ok?: string };

const MAX_DOCS_PER_REQUEST = 30;

export async function uploadDocument(_prev: UploadState, fd: FormData): Promise<UploadState> {
  const reference = String(fd.get("reference") ?? "");
  const user = await requireUser(`/portal/solicitudes/${reference}`);

  // Solo el dueño de la solicitud puede subir documentos.
  const [req] = await db
    .select({ id: serviceRequests.id })
    .from(serviceRequests)
    .where(and(eq(serviceRequests.reference, reference), eq(serviceRequests.userId, user.id)))
    .limit(1);
  if (!req) return { error: "Solicitud no encontrada." };

  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Elige un archivo." };
  if (file.size > MAX_FILE_BYTES) return { error: "El archivo pesa más de 10 MB." };

  const [{ n }] = await db
    .select({ n: count() })
    .from(documents)
    .where(and(eq(documents.requestId, req.id), eq(documents.visibleToClient, true)));
  if (n >= MAX_DOCS_PER_REQUEST) return { error: "Llegaste al límite de documentos para esta solicitud. Escríbenos." };

  const buf = Buffer.from(await file.arrayBuffer());
  const type = detectType(buf, file.name);
  if (!type) return { error: "Formato no permitido. Sube PDF, Word (.docx), JPG o PNG." };

  const { key, sha256 } = await putFile(buf);
  const fileName = cleanFileName(file.name);
  await db.transaction(async (tx) => {
    const [doc] = await tx
      .insert(documents)
      .values({
        requestId: req.id,
        uploadedBy: `cliente:${user.id}`,
        fileName,
        mimeType: type.mime,
        sizeBytes: buf.length,
        sha256,
        storageKey: key,
      })
      .returning({ id: documents.id });
    await tx.insert(requestEvents).values({
      requestId: req.id,
      type: "documento",
      actor: `cliente:${user.id}`,
      data: { documentId: doc.id, fileName },
    });
  });
  refresh();
  return { ok: `Subimos "${fileName}".` };
}
