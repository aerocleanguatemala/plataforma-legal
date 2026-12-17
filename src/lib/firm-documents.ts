import "server-only";
import { eq } from "drizzle-orm";
import { db, documents, requestEvents, serviceRequests } from "@/db";
import { BRAND } from "@/lib/brand";
import { queueEmails } from "@/lib/email/send";
import { templates } from "@/lib/email/templates";
import { MAX_FILE_BYTES, cleanFileName, detectType, putFile } from "@/lib/storage";
import { watermarkPdf } from "@/lib/watermark";

/** Formatos que la firma puede entregar al cliente. El Word queda interno, para que no se reutilice. */
export const CLIENT_MIMES = new Set(["application/pdf", "image/png", "image/jpeg"]);
export const WORD_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
export const WORD_BLOCKED = "El Word queda interno. Al cliente se le entrega el PDF: conviértelo y súbelo.";

/**
 * La firma sube un documento para el cliente (p. ej. el comprobante de ingreso al Registro Mercantil
 * o el testimonio escaneado). Queda visible en su portal, con nombre y mensaje, y opcionalmente:
 * - marca de agua "Copia para <cliente>" (solo PDF);
 * - aviso por correo (sin detalles del caso: solo que hay un documento nuevo).
 */
export async function deliverToClient(opts: {
  requestId: string;
  actor: string;
  file: File;
  title: string;
  message?: string;
  watermark?: boolean;
  notify?: boolean;
}): Promise<{ id: string } | { error: string }> {
  const { file } = opts;
  if (file.size > MAX_FILE_BYTES) return { error: "El archivo pesa más de 10 MB." };
  let buf: Buffer = Buffer.from(await file.arrayBuffer());
  const type = detectType(buf, file.name);
  if (!type) return { error: "Formato no permitido. Sube PDF, JPG o PNG." };
  if (!CLIENT_MIMES.has(type.mime)) return { error: WORD_BLOCKED };
  const [r] = await db.select().from(serviceRequests).where(eq(serviceRequests.id, opts.requestId)).limit(1);
  if (!r) return { error: "La solicitud no existe." };
  if (opts.watermark && type.mime === "application/pdf") {
    const marked = await watermarkPdf(buf, `Copia para ${r.contactName} · ${BRAND}`);
    if (!marked) return { error: "No pudimos poner la marca de agua (¿el PDF tiene contraseña?). Súbelo sin marca o quítale la protección." };
    buf = marked;
  }
  const { key, sha256 } = await putFile(buf);
  const [doc] = await db
    .insert(documents)
    .values({
      requestId: r.id,
      uploadedBy: opts.actor,
      fileName: cleanFileName(file.name),
      mimeType: type.mime,
      sizeBytes: buf.length,
      sha256,
      storageKey: key,
      visibleToClient: true,
      title: opts.title,
      clientMessage: opts.message || null,
    })
    .returning({ id: documents.id });
  await db.insert(requestEvents).values({
    requestId: r.id,
    type: "documento_entregado",
    actor: opts.actor,
    data: { titulo: opts.title, fileName: cleanFileName(file.name), marcaDeAgua: !!opts.watermark },
  });
  if (opts.notify !== false && r.userId)
    await queueEmails([
      { kind: "documento_entregado", to: r.contactEmail, requestId: r.id, ...templates.novedad({ name: r.contactName, reference: r.reference, what: "Te compartimos un documento nuevo en tu portal." }) },
    ]).catch((e) => console.error("aviso de documento", e));
  return doc;
}
