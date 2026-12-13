import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { and, asc, desc, eq, gte, inArray } from "drizzle-orm";
import Link from "next/link";
import { caseDeadlines, caseFiles, db, documents, requestEvents, requestIntakes, requestNotes, serviceRequests, services, user as users } from "@/db";
import { getPhases } from "@/lib/phases";
import { PhaseTracker } from "@/components/phase-tracker";
import { SigningCoordinator } from "@/components/signing-coordinator";
import { paymentInfoForRequest } from "@/lib/payments";
import { proposeSigningAction } from "./actions";
import { formForService } from "@/lib/intake/forms";
import { progress } from "@/lib/intake/logic";
import { formatDue, KIND_LABELS } from "@/lib/cases/format";
import { requireUser } from "@/lib/session";
import { COMPONENT_KIND_LABELS, COMPONENT_KINDS } from "@/lib/quote/types";
import { formatMoney } from "@/lib/quote/engine";
import { STATUS_LABELS } from "@/lib/requests/status";
import { UploadForm } from "@/components/upload-form";
import { StatusPill } from "@/components/status-pill";
import { RequestPaymentBox } from "@/components/request-payment-box";

export const metadata: Metadata = { title: "Mi solicitud", robots: { index: false } };

export default function Page(props: PageProps<"/portal/solicitudes/[reference]">) {
  return (
    <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
      <Detail {...props} />
    </Suspense>
  );
}

const CLIENT_EVENTS = ["documento_entregado", "listo_para_firma", "firma_propuesta", "fase", "retraso", "firma_agendada", "comprobante", "faltan_datos", "datos_aprobados", "pago_recibido", "cobro_enviado", "creada", "estado_cambiado", "documento", "credito_usado", "credito_devuelto", "etapa", "requisitos", "llamada_pedida"];

const fmtDate = (d: Date) =>
  d.toLocaleString("es-GT", { timeZone: "America/Guatemala", dateStyle: "medium", timeStyle: "short" });

async function Detail({ params, searchParams }: PageProps<"/portal/solicitudes/[reference]">) {
  const { reference } = await params;
  const user = await requireUser(`/portal/solicitudes/${reference}`);
  const sp = await searchParams;
  const isNew = sp.nueva === "1";
  const justSent = sp.requisitos === "1";
  const paidNow = sp.pago === "ok";

  const [row] = await db
    .select({ r: serviceRequests, serviceName: services.name, serviceSlug: services.slug, estimatedTime: services.estimatedTime })
    .from(serviceRequests)
    .innerJoin(services, eq(serviceRequests.serviceId, services.id))
    .where(and(eq(serviceRequests.reference, reference), eq(serviceRequests.userId, user.id)))
    .limit(1);
  if (!row) notFound();
  const { r } = row;

  // El cliente solo ve eventos pensados para él; asignaciones y revisiones de conflictos son internas.
  const form = formForService(row.serviceSlug);
  const [phases, lawyer, payInfo] = await Promise.all([
    getPhases(r.id),
    r.assignedTo ? db.select({ name: users.name }).from(users).where(eq(users.id, r.assignedTo)).limit(1).then((x) => x[0] ?? null) : null,
    paymentInfoForRequest(r.reference),
  ]);
  const firmaPhase = phases.find((p) => p.kind === "firma" && p.status === "en_curso") ?? null;
  const [events, docs, messages, caseFile, upcoming, intake] = await Promise.all([
    db
      .select()
      .from(requestEvents)
      .where(and(eq(requestEvents.requestId, r.id), inArray(requestEvents.type, CLIENT_EVENTS)))
      .orderBy(desc(requestEvents.createdAt)),
    db
      .select()
      .from(documents)
      .where(and(eq(documents.requestId, r.id), eq(documents.visibleToClient, true)))
      .orderBy(asc(documents.createdAt)),
    db
      .select({ id: requestNotes.id, body: requestNotes.body, authorName: requestNotes.authorName, createdAt: requestNotes.createdAt })
      .from(requestNotes)
      .where(and(eq(requestNotes.requestId, r.id), eq(requestNotes.visibility, "cliente")))
      .orderBy(desc(requestNotes.createdAt)),
    db.select().from(caseFiles).where(eq(caseFiles.requestId, r.id)).limit(1).then((x) => x[0] ?? null),
    // Solo lo que la firma marcó visible, pendiente, sin notas internas.
    db
      .select({ id: caseDeadlines.id, kind: caseDeadlines.kind, title: caseDeadlines.title, dueAt: caseDeadlines.dueAt, allDay: caseDeadlines.allDay, location: caseDeadlines.location })
      .from(caseDeadlines)
      .where(and(eq(caseDeadlines.requestId, r.id), eq(caseDeadlines.visibleToClient, true), eq(caseDeadlines.status, "pendiente"), gte(caseDeadlines.dueAt, new Date())))
      .orderBy(asc(caseDeadlines.dueAt)),
    form ? db.select().from(requestIntakes).where(eq(requestIntakes.requestId, r.id)).limit(1).then((x) => x[0] ?? null) : null,
  ]);
  const prog = form ? progress(form, intake?.answers ?? {}) : null;
  const docNames = Object.fromEntries(docs.map((d) => [d.id, d.title ?? d.fileName]));
  const timeline = [
    ...events.map((e) => ({ id: e.id, at: e.createdAt, title: describe(e.type, e.data), body: null as string | null })),
    ...messages.map((m) => ({ id: m.id, at: m.createdAt, title: `Mensaje de ${m.authorName}`, body: m.body })),
  ].sort((a, b) => b.at.getTime() - a.at.getTime());

  const q = r.quoteSnapshot;
  return (
    <>
      {isNew && (
        <p className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900 ring-1 ring-emerald-200">
          Recibimos tu solicitud. {form ? "El siguiente paso es completar los requisitos para que el abogado pueda empezar." : "Un abogado la revisará y te contactará. Puedes subir aquí los documentos que tengas."}
        </p>
      )}
      {paidNow && (
        <p className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900 ring-1 ring-emerald-200">
          Recibimos tu pago. {form && intake?.status !== "enviado" ? "Ahora completa los requisitos para que el abogado empiece." : "Tu abogado ya está revisando tus datos. Aquí verás cada avance."}
        </p>
      )}
      {justSent && (
        <p className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900 ring-1 ring-emerald-200">
          Recibimos tus requisitos. Un abogado los revisará y te contactará si falta algo.
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{row.serviceName}</h1>
        <StatusPill status={r.status} />
      </div>
      <p className="mt-1 font-mono text-sm text-ink-soft">{r.reference}</p>
      {intake?.status === "por_corregir" && (
        <section className="mt-6 rounded-2xl bg-amber-50 p-5 text-sm text-amber-950 ring-1 ring-amber-200">
          <p className="font-semibold">Te faltan algunos datos</p>
          {intake.reviewNote && <p className="mt-1 whitespace-pre-wrap">{intake.reviewNote}</p>}
          <Link href={`/portal/solicitudes/${r.reference}/requisitos`} className="mt-3 inline-block rounded-full bg-ink px-4 py-2 font-medium text-white">
            Completar mis datos
          </Link>
        </section>
      )}
      <RequestPaymentBox reference={r.reference} />
      <PhaseTracker
        phases={phases}
        lawyer={lawyer}
        docHref={(id) => `/portal/documentos/${id}`}
        docNames={docNames}
        signingSlot={
          firmaPhase ? (
            <SigningCoordinator
              reference={r.reference}
              action={proposeSigningAction}
              sent={firmaPhase.signingRequest ?? null}
              scheduled={!!firmaPhase.scheduledAt}
              payFirstHref={payInfo?.due ? `/pagar/${r.reference}` : null}
            />
          ) : null
        }
      />
      {(caseFile?.stageVisibleToClient && caseFile.stage) || upcoming.length > 0 ? (
        <section className="mt-6 rounded-2xl border border-line p-5 text-sm" id="avance">
          {caseFile?.stageVisibleToClient && caseFile.stage && (
            <p><span className="text-ink-soft">Etapa actual:</span> <span className="font-medium">{caseFile.stage}</span>{caseFile.caseNumber && <span className="text-ink-soft"> · expediente {caseFile.caseNumber}</span>}</p>
          )}
          {upcoming.length > 0 && (
            <>
              <p className="mt-3 font-medium">Próximas fechas</p>
              <ul className="mt-1 space-y-1">
                {upcoming.map((d) => (
                  <li key={d.id}>{formatDue(d)} · {KIND_LABELS[d.kind]}: {d.title}{d.location && ` · ${d.location}`}</li>
                ))}
              </ul>
            </>
          )}
        </section>
      ) : null}

      {form && prog && (
        <section id="requisitos" className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand/30 bg-brand-soft/40 p-5 text-sm">
          <div className="min-w-0">
            <p className="font-semibold">Requisitos para empezar</p>
            <p className="mt-0.5 text-ink-soft">
              {intake?.status === "por_corregir"
                ? "Tu abogado pidió completar o corregir algunos datos."
                : intake?.approvedAt
                  ? "Tu abogado confirmó que tus datos están completos."
                  : intake?.status === "enviado"
                ? `Enviados el ${fmtDate(intake.submittedAt!)}. Puedes corregirlos y volver a enviarlos.`.replace("m.. ", "m. ")
                : intake
                  ? `Llevas ${prog.done} de ${prog.total} pasos. Tus respuestas están guardadas.`
                  : `${prog.total === 1 ? "Un paso corto" : `${prog.total} pasos cortos`}. Te pediremos: ${form.summary.slice(0, 3).join(", ").toLowerCase()}.`}
            </p>
            {!intake || intake.status !== "enviado" ? (
              <div className="mt-2 h-1.5 w-56 max-w-full overflow-hidden rounded-full bg-white">
                <div className="h-full rounded-full bg-brand" style={{ width: `${Math.round((prog.done / prog.total) * 100)}%` }} />
              </div>
            ) : null}
          </div>
          <Link href={`/portal/solicitudes/${r.reference}/requisitos`} className="rounded-full bg-ink px-4 py-2 font-medium text-white">
            {intake?.status === "enviado" ? "Ver o corregir" : intake ? "Continuar" : "Completar requisitos"}
          </Link>
        </section>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-6">
          <section>
            <h2 className="font-semibold">Documentos</h2>
            {docs.length > 0 && (
              <ul className="mt-3 divide-y divide-line rounded-2xl border border-line">
                {docs.map((d) => (
                  <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                    <span className="min-w-0">
                      <a href={`/portal/documentos/${d.id}`} className="font-medium text-brand hover:underline">📄 {d.title ?? d.fileName}</a>
                      {d.clientMessage && <span className="block text-ink-soft">{d.clientMessage}</span>}
                    </span>
                    <span className="text-xs text-ink-soft">
                      {d.sizeBytes < 1024 * 1024 ? `${Math.max(1, Math.round(d.sizeBytes / 1024))} KB` : `${(d.sizeBytes / 1024 / 1024).toFixed(1)} MB`} · {d.uploadedBy.startsWith("cliente:") ? "Tú" : "La firma"} · {fmtDate(d.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-3">
              <UploadForm reference={r.reference} />
            </div>
          </section>

          <section>
            <h2 className="font-semibold">Historial</h2>
            <ol className="mt-3 space-y-3 border-l border-line pl-5 text-sm">
              {timeline.map((e) => (
                <li key={e.id} className="relative">
                  <span className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full bg-brand" />
                  <p className="font-medium">{e.title}</p>
                  {e.body && <p className="mt-1 whitespace-pre-wrap rounded-lg bg-brand-soft p-3">{e.body}</p>}
                  <p className="text-xs text-ink-soft">{fmtDate(e.at)}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="h-fit rounded-2xl border border-line bg-paper p-5 text-sm">
          <h2 className="font-semibold">Cotización</h2>
          {!r.priceShownToClient || q.status !== "priced" ? (
            <p className="mt-2 text-ink-soft">Un abogado te enviará la cotización exacta.</p>
          ) : (
            <>
              <dl className="mt-3 space-y-1.5">
                {COMPONENT_KINDS.filter((k) => q.subtotals[k]).map((k) => (
                  <div key={k} className="flex justify-between gap-3">
                    <dt className="text-ink-soft">{COMPONENT_KIND_LABELS[k]}</dt>
                    <dd className="tabular-nums">{formatMoney(q.subtotals[k]!, q.currency)}</dd>
                  </div>
                ))}
                {q.tax > 0 && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-soft">{q.taxLabel}</dt>
                    <dd className="tabular-nums">{formatMoney(q.tax, q.currency)}</dd>
                  </div>
                )}
              </dl>
              <div className="mt-3 flex justify-between border-t border-line pt-3 font-semibold">
                <span>Total estimado</span>
                <span className="tabular-nums">{formatMoney(q.total, q.currency)}</span>
              </div>
            </>
          )}
          <p className="mt-4 text-xs text-ink-soft">Plazo estimado: {row.estimatedTime}</p>
        </aside>
      </div>
    </>
  );
}

function describe(type: string, data: Record<string, unknown>) {
  if (type === "creada") return "Solicitud recibida";
  if (type === "fase") return data.accion === "hecha" ? `Fase completada: ${data.fase}` : `Empezó la fase: ${data.fase}`;
  if (type === "retraso") return `Aviso sobre los tiempos (${data.fase}): ${data.motivo}`;
  if (type === "documento_entregado") return `Te compartimos: ${data.titulo}`;
  if (type === "listo_para_firma") return "Tu documento ya está listo para firma";
  if (type === "firma_propuesta") return `Enviaste tus opciones para la firma: ${data.opciones}`;
  if (type === "firma_agendada")
    return `Firma confirmada: ${new Date(String(data.fecha)).toLocaleString("es-GT", { timeZone: "America/Guatemala", dateStyle: "medium", timeStyle: "short" })}${data.forma ? ` · ${data.forma}` : ""}`;
  if (type === "comprobante") return `Comprobante disponible: ${data.fileName}`;
  if (type === "faltan_datos") return "Tu abogado pidió completar o corregir datos";
  if (type === "datos_aprobados") return "Tus datos están completos";
  if (type === "pago_recibido")
    return `${data.parte === "anticipo" ? "Anticipo recibido" : data.parte === "saldo" ? "Saldo recibido" : "Pago recibido"}: ${formatMoney(Number(data.amount), String(data.currency ?? "GTQ"))}${data.cuotas ? ` en ${data.cuotas} cuotas` : ""}`;
  if (type === "cobro_enviado") return `Propuesta lista para pagar: ${formatMoney(Number(data.amount), String(data.currency ?? "GTQ"))}`;
  if (type === "estado_cambiado") return `Estado: ${STATUS_LABELS[data.a as keyof typeof STATUS_LABELS] ?? data.a}`;
  if (type === "documento") return `Documento agregado: ${data.fileName}`;
  if (type === "etapa") return `Avance: ${data.etapa}`;
  if (type === "requisitos") return data.reenvio ? "Corregiste y reenviaste los requisitos" : "Enviaste los requisitos";
  if (type === "llamada_pedida") return "Pediste que un abogado te llame";
  if (type === "credito_usado") return `Incluida en tu plan (${data.credito})`;
  if (type === "credito_devuelto") return "Ya no se cobra a tu plan; el crédito volvió a tu saldo";
  return "Actualización";
}
