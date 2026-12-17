"use server";

import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db, serviceRequests } from "@/db";
import { z } from "zod";
import type { FormState } from "@/components/action-form";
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

const SLOT_LABEL = { manana: "en la mañana", tarde: "en la tarde" } as const;

/** El cliente propone cuándo y dónde firmar su documento notarial. */
export async function proposeSigningAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const reference = String(fd.get("reference") ?? "");
  const user = await requireUser(`/portal/solicitudes/${reference}`);
  const [req] = await db
    .select({ id: serviceRequests.id })
    .from(serviceRequests)
    .where(and(eq(serviceRequests.reference, reference), eq(serviceRequests.userId, user.id)))
    .limit(1);
  if (!req) return { error: "Solicitud no encontrada." };
  const parsed = z
    .object({
      mode: z.enum(["oficina", "visita"]),
      address: z.string().trim().max(300).optional().default(""),
      signers: z.string().trim().min(2, "Escribe quiénes firman.").max(400),
      note: z.string().trim().max(600).optional().default(""),
    })
    .safeParse({ mode: fd.get("mode"), address: fd.get("address") ?? "", signers: fd.get("signers") ?? "", note: fd.get("note") ?? "" });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { mode, address, signers, note } = parsed.data;
  if (mode === "visita" && address.length < 5) return { error: "Escribe la dirección donde firmarían." };

  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Guatemala" });
  const options: string[] = [];
  for (const i of [0, 1, 2]) {
    const day = String(fd.get(`day${i}`) ?? "");
    if (!day) continue;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return { error: "Revisa las fechas." };
    if (day < today) return { error: "Elige fechas de hoy en adelante." };
    const slot = SLOT_LABEL[(String(fd.get(`slot${i}`)) as keyof typeof SLOT_LABEL)] ?? SLOT_LABEL.manana;
    const label = new Date(`${day}T12:00:00-06:00`).toLocaleDateString("es-GT", { timeZone: "America/Guatemala", weekday: "long", day: "numeric", month: "long" });
    options.push(`${label}, ${slot}`);
  }
  if (!options.length) return { error: "Elige al menos un día." };

  const { proposeSigning } = await import("@/lib/phases");
  const out = await proposeSigning(req.id, user.id, { mode, address: mode === "visita" ? address : undefined, options, signers, note: note || undefined });
  if (!out) return { error: "Tu documento todavía no está listo para firma." };
  refresh();
  return { ok: "Listo. Tu abogado te confirma la fecha pronto.", nonce: Date.now() };
}
