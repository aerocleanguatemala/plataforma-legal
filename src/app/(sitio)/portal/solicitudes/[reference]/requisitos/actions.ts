"use server";

import { and, eq, inArray } from "drizzle-orm";
import { db, documents, requestEvents, requestIntakes, serviceRequests, services, user as users } from "@/db";
import { requireUser } from "@/lib/session";
import { storeClientDocument } from "@/lib/client-documents";
import { formForService } from "@/lib/intake/forms";
import { dropFiles, fileIds, sanitize, unsureLabels, validateForm } from "@/lib/intake/logic";
import type { FileRef, IntakeAnswers } from "@/lib/intake/types";
import { adminEmails, queueEmails } from "@/lib/email/send";
import { templates } from "@/lib/email/templates";
import { paymentInfoForRequest } from "@/lib/payments";
import { syncDataPhase } from "@/lib/phases";

/** La solicitud del usuario con su formulario de requisitos (si el servicio tiene uno). */
async function load(reference: string) {
  const u = await requireUser(`/portal/solicitudes/${reference}/requisitos`);
  const [row] = await db
    .select({ id: serviceRequests.id, reference: serviceRequests.reference, assignedTo: serviceRequests.assignedTo, slug: services.slug, serviceName: services.name })
    .from(serviceRequests)
    .innerJoin(services, eq(serviceRequests.serviceId, services.id))
    .where(and(eq(serviceRequests.reference, reference), eq(serviceRequests.userId, u.id)))
    .limit(1);
  if (!row) return null;
  const form = formForService(row.slug);
  return form ? { user: u, req: row, form } : null;
}

export type SaveResult = {
  ok?: string;
  error?: string;
  errors?: Record<string, Record<string, string>>;
  submitted?: boolean;
  /** A dónde seguir después de enviar: al pago si falta pagar, o a la solicitud. */
  next?: string;
};

export async function saveIntake(
  reference: string,
  raw: unknown,
  opts: { submit: boolean; consent: boolean; wantsCall: boolean; callNow?: boolean },
): Promise<SaveResult> {
  const ctx = await load(reference);
  if (!ctx) return { error: "Solicitud no encontrada." };
  const { user: u, req, form } = ctx;

  let answers: IntakeAnswers = sanitize(form, raw);

  // Solo se aceptan archivos que el cliente subió a esta misma solicitud.
  const ids = fileIds(answers);
  if (ids.length) {
    const own = new Set(
      (await db
        .select({ id: documents.id })
        .from(documents)
        .where(and(eq(documents.requestId, req.id), inArray(documents.id, ids), eq(documents.uploadedBy, `cliente:${u.id}`)))).map((d) => d.id),
    );
    if (own.size !== new Set(ids).size) answers = dropFiles(answers, own);
  }

  if (opts.submit) {
    if (!opts.consent) return { error: "Marca la casilla de autorización para enviar." };
    const errors = validateForm(form, answers);
    if (Object.keys(errors).length) {
      await upsert(req.id, form.id, answers, { wantsCall: opts.wantsCall });
      return { error: "Faltan datos. Revisa los pasos marcados.", errors };
    }
  }

  const [prev] = await db.select({ status: requestIntakes.status }).from(requestIntakes).where(eq(requestIntakes.requestId, req.id)).limit(1);
  const now = new Date();
  await db.transaction(async (tx) => {
    await upsert(req.id, form.id, answers, {
      wantsCall: opts.wantsCall,
      ...(opts.submit ? { status: "enviado" as const, consentAt: now, submittedAt: now } : {}),
    }, tx);
    if (opts.callNow && !opts.submit)
      await tx.insert(requestEvents).values({ requestId: req.id, type: "llamada_pedida", actor: `cliente:${u.id}`, data: {} });
    if (opts.submit)
      await tx.insert(requestEvents).values({
        requestId: req.id,
        type: "requisitos",
        actor: `cliente:${u.id}`,
        data: { reenvio: prev?.status === "enviado", llamar: opts.wantsCall },
      });
  });

  if (!opts.submit && !opts.callNow) return { ok: "Guardado. Puedes seguir después." };

  const to = req.assignedTo
    ? (await db.select({ email: users.email }).from(users).where(eq(users.id, req.assignedTo)).limit(1)).map((x) => x.email)
    : await adminEmails();
  const msg = opts.callNow && !opts.submit
    ? templates.llamadaPedida({ reference: req.reference, serviceName: req.serviceName })
    : templates.requisitosRecibidos({
    reference: req.reference,
    serviceName: req.serviceName,
    wantsCall: opts.wantsCall,
    unsure: unsureLabels(form, answers).length,
  });
  await queueEmails(to.map((email) => ({ kind: opts.submit ? "requisitos" : "llamada_pedida", to: email, requestId: req.id, ...msg }))).catch((e) =>
    console.error("aviso de requisitos", e),
  );
  if (!opts.submit) return { ok: "Le avisamos a un abogado para que te llame. Lo que ya llenaste quedó guardado." };
  await syncDataPhase(req.id).catch((e) => console.error("fase de datos", e));
  const pay = await paymentInfoForRequest(req.reference);
  if (pay?.due && !pay.intakePending)
    return { ok: "¡Listo! Tus datos están completos. Sigue el pago.", submitted: true, next: `/pagar/${req.reference}?datos=1` };
  return { ok: "¡Listo! Recibimos tus datos. Un abogado los revisará.", submitted: true, next: `/portal/solicitudes/${req.reference}?requisitos=1` };
}

type Db = Pick<typeof db, "insert">;
async function upsert(
  requestId: string,
  formId: string,
  answers: IntakeAnswers,
  extra: { wantsCall: boolean; status?: "enviado"; consentAt?: Date; submittedAt?: Date },
  tx: Db = db,
) {
  const values = { answers, wantsCall: extra.wantsCall, updatedAt: new Date(), ...(extra.status ? { status: extra.status, consentAt: extra.consentAt, submittedAt: extra.submittedAt } : {}) };
  await tx
    .insert(requestIntakes)
    .values({ requestId, formId, ...values })
    .onConflictDoUpdate({ target: requestIntakes.requestId, set: { formId, ...values } });
}

export type UploadResult = { file?: FileRef; error?: string };

export async function uploadIntakeFile(fd: FormData): Promise<UploadResult> {
  const ctx = await load(String(fd.get("reference") ?? ""));
  if (!ctx) return { error: "Solicitud no encontrada." };
  const res = await storeClientDocument(ctx.req.id, ctx.user.id, fd.get("file"));
  if ("error" in res) return { error: res.error };
  return { file: { id: res.id, name: res.fileName } };
}
