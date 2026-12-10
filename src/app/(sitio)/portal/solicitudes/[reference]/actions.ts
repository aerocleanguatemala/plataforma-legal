"use server";

import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db, serviceRequests } from "@/db";
import { requireUser } from "@/lib/session";
import { storeClientDocument } from "@/lib/client-documents";

export type UploadState = { error?: string; ok?: string };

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

  const res = await storeClientDocument(req.id, user.id, fd.get("file"));
  if ("error" in res) return { error: res.error };
  const fileName = res.fileName;
  refresh();
  return { ok: `Subimos "${fileName}".` };
}
