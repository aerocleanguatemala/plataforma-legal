import "server-only";
import { and, asc, eq } from "drizzle-orm";
import {
  db,
  documents,
  payments,
  requestEvents,
  requestIntakes,
  requestPhases,
  serviceCategories,
  serviceRequests,
  services,
  user as users,
  type RequestPhase,
  type SigningRequest,
} from "@/db";
import { isLitigationCategory } from "@/db/data/rubros";
import { formForService } from "@/lib/intake/forms";
import { adminEmails, queueEmails } from "@/lib/email/send";
import { templates } from "@/lib/email/templates";
import { phasesFor } from "./templates";
import { WORD_BLOCKED, WORD_MIME } from "@/lib/firm-documents";

export type { RequestPhase };

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** Crea las fases de la solicitud a partir de la plantilla de su servicio (si todavía no las tiene). */
export async function ensurePhases(requestId: string) {
  const existing = await db.select({ id: requestPhases.id }).from(requestPhases).where(eq(requestPhases.requestId, requestId)).limit(1);
  if (existing.length) return;
  const [row] = await db
    .select({ slug: services.slug, rubro: serviceCategories.slug })
    .from(serviceRequests)
    .innerJoin(services, eq(services.id, serviceRequests.serviceId))
    .innerJoin(serviceCategories, eq(serviceCategories.id, services.categoryId))
    .where(eq(serviceRequests.id, requestId))
    .limit(1);
  if (!row) return;
  const now = new Date();
  const list = phasesFor(row.slug, row.rubro, isLitigationCategory(row.rubro));
  await db
    .insert(requestPhases)
    .values(
      list.map((p, i) => ({
        requestId,
        key: p.key,
        kind: p.kind ?? null,
        label: p.label,
        description: p.description,
        estimate: p.estimate ?? null,
        position: i,
        status: i === 0 ? ("en_curso" as const) : ("pendiente" as const),
        startedAt: i === 0 ? now : null,
      })),
    )
    .onConflictDoNothing();
}

export async function getPhases(requestId: string) {
  await ensurePhases(requestId);
  return db.select().from(requestPhases).where(eq(requestPhases.requestId, requestId)).orderBy(asc(requestPhases.position));
}

async function clientOf(requestId: string) {
  const [r] = await db.select().from(serviceRequests).where(eq(serviceRequests.id, requestId)).limit(1);
  return r ?? null;
}

/** Aviso al cliente (sin detalles del caso en el correo: solo que hay novedades y el enlace al portal). */
async function notify(requestId: string, kind: string, what: string) {
  const r = await clientOf(requestId);
  if (!r?.userId) return;
  await queueEmails([{ kind, to: r.contactEmail, requestId, ...templates.novedad({ name: r.contactName, reference: r.reference, what }) }]).catch((e) =>
    console.error("aviso de fase", e),
  );
}

/**
 * Termina la fase en curso y empieza la siguiente. Efectos:
 * - al pasar de la revisión de datos al trabajo, la solicitud queda "en proceso";
 * - al empezar la entrega, si el cliente eligió 50 % y 50 %, se le envía el cobro del saldo;
 * - al terminar la última fase, la solicitud queda "completada".
 */
export async function advancePhase(requestId: string, actor: string, opts: { notifyClient?: boolean } = {}) {
  await ensurePhases(requestId);
  const now = new Date();
  const out = await db.transaction(async (tx) => {
    const list = await tx.select().from(requestPhases).where(eq(requestPhases.requestId, requestId)).orderBy(asc(requestPhases.position)).for("update");
    const current = list.find((p) => p.status === "en_curso") ?? list.find((p) => p.status === "pendiente");
    if (!current) return null;
    await tx.update(requestPhases).set({ status: "hecha", completedAt: now, startedAt: current.startedAt ?? now }).where(eq(requestPhases.id, current.id));
    await tx.insert(requestEvents).values({ requestId, type: "fase", actor, data: { fase: current.label, accion: "hecha" } });
    const next = list.find((p) => p.position > current.position && p.status === "pendiente") ?? null;
    if (next) {
      await tx.update(requestPhases).set({ status: "en_curso", startedAt: now }).where(eq(requestPhases.id, next.id));
      await tx.insert(requestEvents).values({ requestId, type: "fase", actor, data: { fase: next.label, accion: "inicio" } });
    }
    await syncRequestStatus(tx, requestId, current, next, actor);
    return { current, next };
  });
  if (!out) return null;
  if (out.next?.kind === "entrega") await chargeBalanceIfNeeded(requestId, actor);
  if (out.next?.kind === "firma") {
    // Aviso especial: el documento notarial ya está listo y el cliente coordina la firma desde su portal.
    await db.insert(requestEvents).values({ requestId, type: "listo_para_firma", actor, data: { fase: out.next.label } });
    await notify(
      requestId,
      "listo_para_firma",
      "Tu documento ya está listo para firma. Entra a tu portal y dinos qué días te quedan bien y dónde prefieres firmar.",
    );
  } else if (opts.notifyClient !== false)
    await notify(requestId, "fase", out.next ? `Tu trámite avanzó a la fase "${out.next.label}".` : "Tu trámite quedó completado.");
  return out;
}

async function syncRequestStatus(tx: Tx, requestId: string, done: RequestPhase, next: RequestPhase | null, actor: string) {
  const [r] = await tx.select({ status: serviceRequests.status }).from(serviceRequests).where(eq(serviceRequests.id, requestId)).limit(1);
  if (!r) return;
  let to: "en_proceso" | "completada" | null = null;
  if (!next) to = "completada";
  else if (done.kind === "revision" && ["nueva", "en_revision", "cotizada", "aceptada"].includes(r.status)) to = "en_proceso";
  if (!to || r.status === to || ["rechazada", "cancelada"].includes(r.status)) return;
  await tx.update(serviceRequests).set({ status: to, updatedAt: new Date() }).where(eq(serviceRequests.id, requestId));
  await tx.insert(requestEvents).values({ requestId, type: "estado_cambiado", actor, data: { de: r.status, a: to, motivo: "fase" } });
}

/** Con 50 % y 50 %, al empezar la entrega se le cobra al cliente el saldo (una sola vez). */
async function chargeBalanceIfNeeded(requestId: string, actor: string) {
  const r = await clientOf(requestId);
  if (!r || r.paymentPlan !== "mitad") return;
  const list = await db.select().from(payments).where(eq(payments.requestId, requestId));
  const advance = list.find((p) => p.part === "anticipo" && p.status === "pagado");
  if (!advance || list.some((p) => p.part === "saldo" && ["pendiente", "pagado"].includes(p.status))) return;
  const total = advance.breakdown.find((l) => l.label === "Total del servicio")?.amount ?? advance.amountCents * 2;
  const { createFirmCharge } = await import("@/lib/payments");
  await createFirmCharge({ requestId, amountCents: total - advance.amountCents, description: "Saldo contra entrega (50 %)", actor, part: "saldo" });
}

/**
 * La primera fase ("datos y pago recibidos") se completa sola cuando el cliente envió sus datos
 * y, si el servicio tenía precio fijo, ya pagó (el anticipo o el total).
 */
export async function syncDataPhase(requestId: string) {
  const list = await getPhases(requestId);
  const first = list[0];
  if (!first || first.kind !== "datos" || first.status !== "en_curso") return;
  const [row] = await db
    .select({ r: serviceRequests, slug: services.slug })
    .from(serviceRequests)
    .innerJoin(services, eq(services.id, serviceRequests.serviceId))
    .where(eq(serviceRequests.id, requestId))
    .limit(1);
  if (!row) return;
  const form = formForService(row.slug);
  if (form) {
    const [intake] = await db.select({ status: requestIntakes.status }).from(requestIntakes).where(eq(requestIntakes.requestId, requestId)).limit(1);
    if (intake?.status !== "enviado") return;
  }
  const paid = (await db.select({ id: payments.id }).from(payments).where(and(eq(payments.requestId, requestId), eq(payments.status, "pagado"))).limit(1)).length > 0;
  if (row.r.priceShownToClient && !paid) return;
  await advancePhase(requestId, "sistema", { notifyClient: false });
}

/** El abogado confirma que los datos están completos: termina la revisión y empieza el trabajo. */
export async function approveData(requestId: string, actor: string) {
  const now = new Date();
  await db.update(requestIntakes).set({ approvedAt: now, approvedBy: actor, reviewNote: null, status: "enviado" }).where(eq(requestIntakes.requestId, requestId));
  const list = await getPhases(requestId);
  // Si la fase de datos seguía abierta (p. ej., el cliente envió datos sin pagar aún), no se salta: solo se cierra la revisión si está en curso.
  const review = list.find((p) => p.kind === "revision");
  await db.insert(requestEvents).values({ requestId, type: "datos_aprobados", actor, data: {} });
  if (review?.status === "en_curso") return advancePhase(requestId, actor);
  await notify(requestId, "datos_aprobados", "Tu abogado confirmó que tus datos están completos.");
  return null;
}

/** El abogado pide corregir o completar datos: el cliente lo ve en su portal y puede reenviarlos. */
export async function requestCorrections(requestId: string, actor: string, note: string) {
  await db.update(requestIntakes).set({ status: "por_corregir", reviewNote: note, approvedAt: null, updatedAt: new Date() }).where(eq(requestIntakes.requestId, requestId));
  await db.insert(requestEvents).values({ requestId, type: "faltan_datos", actor, data: { nota: note } });
  await notify(requestId, "faltan_datos", "Tu abogado necesita que completes o corrijas algunos datos.");
}

/** Informa un retraso al cliente (p. ej., "el Registro Mercantil está atrasado"). Queda como nota en la fase en curso. */
export async function reportDelay(requestId: string, actor: string, reason: string) {
  const list = await getPhases(requestId);
  const current = list.find((p) => p.status === "en_curso");
  if (!current) return null;
  await db.update(requestPhases).set({ clientNote: reason }).where(eq(requestPhases.id, current.id));
  await db.insert(requestEvents).values({ requestId, type: "retraso", actor, data: { fase: current.label, motivo: reason } });
  await notify(requestId, "retraso", "Hay una novedad sobre los tiempos de tu trámite.");
  return current;
}

/** Agenda la firma (fecha y forma) en la fase de firma. */
export async function scheduleSigning(requestId: string, actor: string, at: Date, detail: string) {
  const list = await getPhases(requestId);
  const phase = list.find((p) => p.kind === "firma");
  if (!phase) return null;
  await db.update(requestPhases).set({ scheduledAt: at, scheduleDetail: detail }).where(eq(requestPhases.id, phase.id));
  await db.insert(requestEvents).values({ requestId, type: "firma_agendada", actor, data: { fecha: at.toISOString(), forma: detail } });
  await notify(requestId, "firma_agendada", "Confirmamos la fecha de firma de tu documento. Revisa el día, la hora y el lugar en tu portal.");
  return phase;
}

/**
 * El cliente propone desde su portal cuándo y dónde firmar (solo con la fase de firma en curso).
 * Se avisa al abogado asignado (o a los administradores) para que confirme la fecha.
 */
export async function proposeSigning(requestId: string, actor: string, req: Omit<SigningRequest, "sentAt">) {
  const list = await getPhases(requestId);
  const phase = list.find((p) => p.kind === "firma");
  if (!phase || phase.status !== "en_curso") return null;
  const value: SigningRequest = { ...req, sentAt: new Date().toISOString() };
  await db.update(requestPhases).set({ signingRequest: value }).where(eq(requestPhases.id, phase.id));
  await db.insert(requestEvents).values({ requestId, type: "firma_propuesta", actor, data: { opciones: req.options.join(" / "), forma: req.mode } });
  const r = await clientOf(requestId);
  if (r) {
    const to = r.assignedTo
      ? (await db.select({ email: users.email }).from(users).where(eq(users.id, r.assignedTo)).limit(1)).map((x) => x.email)
      : await adminEmails();
    await queueEmails(to.map((email) => ({ kind: "firma_propuesta", to: email, requestId, ...templates.firmaPropuesta({ reference: r.reference }) }))).catch((e) =>
      console.error("aviso de firma", e),
    );
  }
  return phase;
}

/** Adjunta un comprobante a una fase y lo comparte con el cliente. */
export async function attachReceipt(requestId: string, actor: string, phaseId: string, documentId: string) {
  const [doc] = await db.select().from(documents).where(and(eq(documents.id, documentId), eq(documents.requestId, requestId))).limit(1);
  const [phase] = await db.select().from(requestPhases).where(and(eq(requestPhases.id, phaseId), eq(requestPhases.requestId, requestId))).limit(1);
  if (!doc || !phase) return null;
  if (doc.mimeType === WORD_MIME) return { error: WORD_BLOCKED } as const;
  await db.update(documents).set({ visibleToClient: true }).where(eq(documents.id, doc.id));
  await db.update(requestPhases).set({ documentId: doc.id }).where(eq(requestPhases.id, phase.id));
  await db.insert(requestEvents).values({ requestId, type: "comprobante", actor, data: { fase: phase.label, fileName: doc.fileName } });
  await notify(requestId, "comprobante", "Te compartimos un comprobante de tu trámite.");
  return phase;
}
