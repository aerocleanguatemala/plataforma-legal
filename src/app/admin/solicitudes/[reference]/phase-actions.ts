"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import type { FormState } from "@/components/action-form";
import { requireRequestAccess } from "@/lib/access";
import { actorOf, requireStaffAction } from "@/lib/staff";
import { eq } from "drizzle-orm";
import { db, requestPhases } from "@/db";
import { deliverToClient } from "@/lib/firm-documents";
import { advancePhase, approveData, attachReceipt, reportDelay, requestCorrections, scheduleSigning } from "@/lib/phases";

const done = (ok: string): FormState => ({ ok, nonce: Date.now() });
const id = z.uuid();

export async function advance(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction();
  const requestId = id.safeParse(fd.get("requestId"));
  if (!requestId.success) return { error: "Datos inválidos." };
  await requireRequestAccess(staff, requestId.data);
  const out = await advancePhase(requestId.data, actorOf(staff));
  if (!out) return { error: "No hay fases pendientes." };
  refresh();
  return done(out.next ? `Listo. Ahora en: ${out.next.label}. El cliente recibió un aviso.` : "Trámite completado. El cliente recibió un aviso.");
}

export async function approve(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction();
  const requestId = id.safeParse(fd.get("requestId"));
  if (!requestId.success) return { error: "Datos inválidos." };
  await requireRequestAccess(staff, requestId.data);
  await approveData(requestId.data, actorOf(staff));
  refresh();
  return done("Datos confirmados. El cliente ve que su trámite avanzó.");
}

export async function askCorrections(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction();
  const parsed = z
    .object({ requestId: z.uuid(), note: z.string().trim().min(5, "Escribe qué datos faltan o hay que corregir.").max(4000) })
    .safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  await requireRequestAccess(staff, parsed.data.requestId);
  await requestCorrections(parsed.data.requestId, actorOf(staff), parsed.data.note);
  refresh();
  return done("Le pedimos al cliente que complete los datos. Lo ve en su portal y recibió un correo.");
}

export async function delay(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction();
  const parsed = z
    .object({ requestId: z.uuid(), reason: z.string().trim().min(5, "Explica el motivo en una frase.").max(1000) })
    .safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  await requireRequestAccess(staff, parsed.data.requestId);
  const out = await reportDelay(parsed.data.requestId, actorOf(staff), parsed.data.reason);
  if (!out) return { error: "No hay una fase en curso." };
  refresh();
  return done("Aviso enviado al cliente.");
}

export async function signing(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction();
  const parsed = z
    .object({
      requestId: z.uuid(),
      when: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Elige fecha y hora."),
      mode: z.enum(["oficina", "envio", "domicilio"]),
      detail: z.string().trim().max(300).optional().default(""),
    })
    .safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  await requireRequestAccess(staff, parsed.data.requestId);
  const { requestId, when, mode, detail } = parsed.data;
  // La hora se escribe en hora de Guatemala (UTC-6, sin horario de verano).
  const at = new Date(`${when}:00-06:00`);
  const label = { oficina: "En nuestra oficina", envio: "Te enviamos el documento a firma", domicilio: "Vamos a tu oficina o domicilio" }[mode];
  const out = await scheduleSigning(requestId, actorOf(staff), at, [label, detail].filter(Boolean).join(" · "));
  if (!out) return { error: "Este trámite no tiene fase de firma." };
  refresh();
  return done("Firma agendada. El cliente la ve en su portal.");
}

export async function receipt(_prev: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaffAction();
  const parsed = z
    .object({ requestId: z.uuid(), phaseId: z.uuid(), documentId: z.union([z.uuid(), z.literal("")]).optional().default("") })
    .safeParse({ requestId: fd.get("requestId"), phaseId: fd.get("phaseId"), documentId: fd.get("documentId") ?? "" });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  await requireRequestAccess(staff, parsed.data.requestId);
  let documentId = parsed.data.documentId;
  const file = fd.get("file");
  if (file instanceof File && file.size > 0) {
    // Comprobante nuevo (p. ej., la constancia de ingreso del Registro Mercantil) que sube la firma. Solo PDF o imagen.
    const [phase] = await db.select({ label: requestPhases.label }).from(requestPhases).where(eq(requestPhases.id, parsed.data.phaseId)).limit(1);
    const res = await deliverToClient({ requestId: parsed.data.requestId, actor: actorOf(staff), file, title: `Comprobante: ${phase?.label ?? "trámite"}`, notify: false });
    if ("error" in res) return { error: res.error };
    documentId = res.id;
  }
  if (!documentId) return { error: "Sube el comprobante o elige un documento." };
  const out = await attachReceipt(parsed.data.requestId, actorOf(staff), parsed.data.phaseId, documentId);
  if (!out) return { error: "No se pudo adjuntar." };
  if ("error" in out) return { error: out.error };
  refresh();
  return done("Comprobante compartido con el cliente.");
}
