import "server-only";
import { and, count, eq } from "drizzle-orm";
import { db, documents, requestEvents } from "@/db";
import { MAX_FILE_BYTES, cleanFileName, detectType, putFile } from "@/lib/storage";

export const MAX_DOCS_PER_REQUEST = 40;

/** Guarda un archivo que sube el cliente en su solicitud. Valida tamaño, tipo real y límite por solicitud. */
export async function storeClientDocument(requestId: string, userId: string, file: FormDataEntryValue | null) {
  if (!(file instanceof File) || file.size === 0) return { error: "Elige un archivo." } as const;
  if (file.size > MAX_FILE_BYTES) return { error: "El archivo pesa más de 10 MB." } as const;

  const [{ n }] = await db
    .select({ n: count() })
    .from(documents)
    .where(and(eq(documents.requestId, requestId), eq(documents.visibleToClient, true)));
  if (n >= MAX_DOCS_PER_REQUEST) return { error: "Llegaste al límite de documentos para esta solicitud. Escríbenos." } as const;

  const buf = Buffer.from(await file.arrayBuffer());
  const type = detectType(buf, file.name);
  if (!type) return { error: "Formato no permitido. Sube PDF, Word (.docx), JPG o PNG." } as const;

  const { key, sha256 } = await putFile(buf);
  const fileName = cleanFileName(file.name);
  const id = await db.transaction(async (tx) => {
    const [doc] = await tx
      .insert(documents)
      .values({ requestId, uploadedBy: `cliente:${userId}`, fileName, mimeType: type.mime, sizeBytes: buf.length, sha256, storageKey: key })
      .returning({ id: documents.id });
    await tx.insert(requestEvents).values({ requestId, type: "documento", actor: `cliente:${userId}`, data: { documentId: doc.id, fileName } });
    return doc.id;
  });
  return { id, fileName } as const;
}
