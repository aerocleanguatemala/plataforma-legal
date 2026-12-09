import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { and, asc, desc, eq, gte, inArray } from "drizzle-orm";
import { caseDeadlines, caseFiles, db, documents, requestEvents, requestNotes, serviceRequests, services } from "@/db";
import { formatDue, KIND_LABELS } from "@/lib/cases/format";
import { requireUser } from "@/lib/session";
import { COMPONENT_KIND_LABELS, COMPONENT_KINDS } from "@/lib/quote/types";
import { formatMoney } from "@/lib/quote/engine";
import { STATUS_LABELS } from "@/lib/requests/status";
import { UploadForm } from "@/components/upload-form";
import { StatusPill } from "@/components/status-pill";

export const metadata: Metadata = { title: "Mi solicitud", robots: { index: false } };

export default function Page(props: PageProps<"/portal/solicitudes/[reference]">) {
  return (
    <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
      <Detail {...props} />
    </Suspense>
  );
}

const CLIENT_EVENTS = ["creada", "estado_cambiado", "documento", "credito_usado", "credito_devuelto", "etapa"];

const fmtDate = (d: Date) =>
  d.toLocaleString("es-GT", { timeZone: "America/Guatemala", dateStyle: "medium", timeStyle: "short" });

async function Detail({ params, searchParams }: PageProps<"/portal/solicitudes/[reference]">) {
  const { reference } = await params;
  const user = await requireUser(`/portal/solicitudes/${reference}`);
  const isNew = (await searchParams).nueva === "1";

  const [row] = await db
    .select({ r: serviceRequests, serviceName: services.name, estimatedTime: services.estimatedTime })
    .from(serviceRequests)
    .innerJoin(services, eq(serviceRequests.serviceId, services.id))
    .where(and(eq(serviceRequests.reference, reference), eq(serviceRequests.userId, user.id)))
    .limit(1);
  if (!row) notFound();
  const { r } = row;

  // El cliente solo ve eventos pensados para él; asignaciones y revisiones de conflictos son internas.
  const [events, docs, messages, caseFile, upcoming] = await Promise.all([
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
  ]);
  const timeline = [
    ...events.map((e) => ({ id: e.id, at: e.createdAt, title: describe(e.type, e.data), body: null as string | null })),
    ...messages.map((m) => ({ id: m.id, at: m.createdAt, title: `Mensaje de ${m.authorName}`, body: m.body })),
  ].sort((a, b) => b.at.getTime() - a.at.getTime());

  const q = r.quoteSnapshot;
  return (
    <>
      {isNew && (
        <p className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900 ring-1 ring-emerald-200">
          Recibimos tu solicitud. Un abogado la revisará y te contactará. Puedes subir aquí los documentos que tengas.
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{row.serviceName}</h1>
        <StatusPill status={r.status} />
      </div>
      <p className="mt-1 font-mono text-sm text-ink-soft">{r.reference}</p>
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

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-6">
          <section>
            <h2 className="font-semibold">Documentos</h2>
            {docs.length > 0 && (
              <ul className="mt-3 divide-y divide-line rounded-2xl border border-line">
                {docs.map((d) => (
                  <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                    <a href={`/portal/documentos/${d.id}`} className="font-medium text-brand hover:underline">{d.fileName}</a>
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
  if (type === "estado_cambiado") return `Estado: ${STATUS_LABELS[data.a as keyof typeof STATUS_LABELS] ?? data.a}`;
  if (type === "documento") return `Documento agregado: ${data.fileName}`;
  if (type === "etapa") return `Avance: ${data.etapa}`;
  if (type === "credito_usado") return `Incluida en tu plan (${data.credito})`;
  if (type === "credito_devuelto") return "Ya no se cobra a tu plan; el crédito volvió a tu saldo";
  return "Actualización";
}
