import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ActionForm } from "@/components/action-form";
import { StatusPill } from "@/components/status-pill";
import { findConflicts } from "@/lib/conflicts";
import { formatMoney } from "@/lib/quote/engine";
import { getRequestForStaff, getStaffList, knownPartiesExcept, termsFor } from "@/lib/requests/admin-data";
import { STATUS_LABELS, STATUSES } from "@/lib/requests/status";
import { ROLE_LABELS, requireStaff } from "@/lib/staff";
import { canSee } from "@/lib/access";
import { WORD_MIME } from "@/lib/firm-documents";
import { applyCredit, releaseCredit } from "@/app/admin/suscripciones/actions";
import { coveringAllowances, hasBalance } from "@/lib/subscriptions/period";
import { getCreditForRequest, getOpenSubscriptionForClient, SUBSCRIPTION_STATUS_LABELS } from "@/lib/subscriptions/data";
import { CaseSection } from "./case-section";
import { IntakeSection } from "./intake-section";
import { PaymentSection } from "./payment-section";
import { PhaseSection } from "./phase-section";
import { formForService } from "@/lib/intake/forms";
import { addNote, assignRequest, changeStatus, saveConflictCheck, setDocumentVisibility, uploadForClient } from "./actions";

export const metadata: Metadata = { title: "Panel · Solicitud", robots: { index: false } };

const fmt = (d: Date) => d.toLocaleString("es-GT", { timeZone: "America/Guatemala", dateStyle: "medium", timeStyle: "short" });
const box = "rounded-2xl border border-line p-5";
const field = "mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-brand";

const RESULT_LABELS = {
  sin_conflicto: "Sin conflicto",
  posible_conflicto: "Posible conflicto: requiere análisis",
  conflicto: "Conflicto: no se puede aceptar",
} as const;

export default function Page(props: PageProps<"/admin/solicitudes/[reference]">) {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-5 py-8">
      <Link href="/admin" className="text-sm text-ink-soft hover:text-ink">← Solicitudes</Link>
      <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
        <Detail {...props} />
      </Suspense>
    </div>
  );
}

async function Detail({ params, searchParams }: PageProps<"/admin/solicitudes/[reference]">) {
  const { reference } = await params;
  const staff = await requireStaff(`/admin/solicitudes/${reference}`);
  const data = await getRequestForStaff(reference);
  // Un abogado solo entra a los casos que tiene asignados.
  if (!data || !canSee(staff, data.r.assignedTo)) notFound();
  const { r, isLitigation, pricing } = data;
  const sp = await searchParams;
  const extra = typeof sp.extra === "string" ? sp.extra.slice(0, 2000) : "";
  const generated = sp.generado === "1";

  const [staffList, matches, subView, credit] = await Promise.all([
    getStaffList(),
    isLitigation ? knownPartiesExcept(r.id).then((p) => findConflicts(termsFor(r, extra), p)) : Promise.resolve([]),
    r.clientId ? getOpenSubscriptionForClient(r.clientId) : Promise.resolve(null),
    getCreditForRequest(r.id),
  ]);
  const covering = subView?.sub.status === "activa" ? coveringAllowances(subView.allowances, r.serviceId) : [];
  const terms = isLitigation ? termsFor(r, extra) : [];
  const labels = Object.fromEntries(pricing.questions.map((q) => [q.key, q]));
  const assigned = staffList.find((s) => s.id === r.assignedTo);
  const latest = data.checks[0];

  return (
    <>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{data.serviceName}</h1>
        <StatusPill status={r.status} />
        {isLitigation && (
          <span className={`rounded-full px-2.5 py-0.5 text-xs ring-1 ${latest?.result === "sin_conflicto" ? "bg-emerald-50 text-emerald-800 ring-emerald-200" : "bg-amber-50 text-amber-900 ring-amber-200"}`}>
            {latest ? `Conflictos: ${RESULT_LABELS[latest.result]}` : "Conflictos: pendiente"}
          </span>
        )}
      </div>
      <p className="mt-1 text-sm text-ink-soft">
        <span className="whitespace-nowrap font-mono">{r.reference}</span> · {data.categoryName} · recibida {fmt(r.createdAt)} ·{" "}
        {assigned ? `a cargo de ${assigned.name}` : "sin asignar"}
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-6">
          <section className={`${box} grid gap-6 sm:grid-cols-2`}>
            <div className="text-sm">
              <h2 className="font-semibold">Cliente</h2>
              {r.clientId && (
                <Link href={`/admin/clientes/${r.clientId}`} className="mt-1 inline-block text-brand hover:underline">
                  Ficha de {data.clientName} →
                </Link>
              )}
              <p className="mt-2">{r.contactName}</p>
              {r.companyName && <p>{r.companyName}</p>}
              <p><a className="text-brand" href={`mailto:${r.contactEmail}`}>{r.contactEmail}</a></p>
              <p>{r.contactPhone}</p>
              <p className="mt-2 text-xs text-ink-soft">{r.userId ? "Tiene cuenta en el portal" : "Sin cuenta: no verá mensajes en el portal"}</p>
              {r.message && <p className="mt-3 whitespace-pre-wrap text-ink-soft">{r.message}</p>}
            </div>
            <div className="text-sm">
              <h2 className="font-semibold">Respuestas</h2>
              <dl className="mt-2 space-y-1.5">
                {Object.entries(r.answers).map(([k, v]) => {
                  const q = labels[k];
                  const shown =
                    q?.type === "select" ? (q.options.find((o) => o.value === v)?.label ?? String(v)) : typeof v === "boolean" ? (v ? "Sí" : "No") : String(v);
                  return (
                    <div key={k}>
                      <dt className="text-ink-soft">{q?.label ?? k}</dt>
                      <dd className="whitespace-pre-wrap">{shown}</dd>
                    </div>
                  );
                })}
              </dl>
              <p className="mt-3 text-ink-soft">
                Cotización:{" "}
                {r.quoteSnapshot.status === "priced" ? formatMoney(r.quoteSnapshot.total, r.quoteSnapshot.currency) : "personalizada"}
                {!r.priceShownToClient && " (el cliente vio “precio por confirmar”)"}
              </p>
            </div>
          </section>

          <PhaseSection requestId={r.id} box={box} />
          <IntakeSection requestId={r.id} formId={formForService(data.serviceSlug)?.id ?? null} />

          {isLitigation && (
            <section className={box} id="conflictos">
              <h2 className="font-semibold">Revisión de conflictos de interés</h2>
              <p className="mt-1 text-sm text-ink-soft">
                Busca a las partes en todos los asuntos registrados. El sistema solo sugiere coincidencias; la conclusión es tuya.
              </p>
              <ul className="mt-3 flex flex-wrap gap-2 text-xs">
                {terms.map((t) => (
                  <li key={`${t.role}${t.name}`} className="rounded-full bg-paper px-2.5 py-1 ring-1 ring-line">
                    <span className="text-ink-soft">{t.role === "cliente" ? "Cliente" : "Contraparte"}:</span> {t.name}
                  </li>
                ))}
              </ul>
              <form className="mt-3 flex flex-wrap items-end gap-2 text-sm">
                <label className="min-w-0 flex-1">
                  <span className="text-ink-soft">Otras partes relacionadas (socios, empresas del grupo), separadas por coma</span>
                  <input name="extra" defaultValue={extra} className={field} />
                </label>
                <button className="whitespace-nowrap rounded-lg border border-line px-3 py-2">Buscar de nuevo</button>
              </form>

              {matches.length === 0 ? (
                <p className="mt-4 rounded-lg bg-paper p-3 text-sm">No hay coincidencias con otros asuntos registrados.</p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="text-xs text-ink-soft">
                      <tr><th className="py-2 pr-3">Alerta</th><th className="pr-3">Buscado</th><th className="pr-3">Encontrado</th><th className="pr-3">En</th></tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {matches.map((m, i) => (
                        <tr key={i}>
                          <td className="py-2 pr-3">
                            <span className={m.severity === "alta" ? "font-medium text-red-700" : "text-ink-soft"}>
                              {m.severity === "alta" ? "Lado contrario" : "Mismo lado"}
                            </span>
                            <span className="block text-xs text-ink-soft">{m.kind === "exacta" ? "nombre igual" : "nombre parecido"}</span>
                          </td>
                          <td className="pr-3">{m.term} <span className="text-xs text-ink-soft">({m.termRole})</span></td>
                          <td className="pr-3">{m.matchedName} <span className="text-xs text-ink-soft">({m.matchedRole})</span></td>
                          <td className="pr-3">
                            <Link className="whitespace-nowrap font-mono text-brand" href={`/admin/solicitudes/${m.reference}`}>{m.reference}</Link>
                            <span className="block text-xs text-ink-soft">{m.serviceName} · {STATUS_LABELS[m.status as keyof typeof STATUS_LABELS] ?? m.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <ActionForm action={saveConflictCheck} submitLabel="Guardar revisión" className="mt-5 border-t border-line pt-4 text-sm">
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="extra" value={extra} />
                <fieldset>
                  <legend className="font-medium">Conclusión</legend>
                  <div className="mt-2 space-y-1.5">
                    {(Object.keys(RESULT_LABELS) as (keyof typeof RESULT_LABELS)[]).map((k) => (
                      <label key={k} className="flex items-center gap-2">
                        <input type="radio" name="result" value={k} required /> {RESULT_LABELS[k]}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label className="mt-3 block">
                  <span className="text-ink-soft">Notas de la revisión</span>
                  <textarea name="notes" rows={2} className={field} />
                </label>
              </ActionForm>

              {data.checks.length > 0 && (
                <ul className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
                  {data.checks.map((c) => (
                    <li key={c.id}>
                      <span className="font-medium">{RESULT_LABELS[c.result]}</span>{" "}
                      <span className="text-ink-soft">· {c.performedByName} · {fmt(c.createdAt)} · {c.matches.length} coincidencias</span>
                      {c.notes && <p className="whitespace-pre-wrap text-ink-soft">{c.notes}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          <CaseSection
            requestId={r.id}
            isLitigation={isLitigation}
            caseFile={data.caseFile}
            deadlines={data.deadlines}
            staff={staffList}
            defaultResponsible={r.assignedTo}
          />

          <section className={box}>
            <h2 className="font-semibold">Comunicación</h2>
            <ActionForm action={addNote} submitLabel="Guardar" className="mt-3 text-sm">
              <input type="hidden" name="id" value={r.id} />
              <textarea name="body" rows={3} required className={field} placeholder="Escribe una nota o un mensaje" />
              <div className="mt-2 flex flex-wrap gap-4">
                <label className="flex items-center gap-2"><input type="radio" name="visibility" value="interna" defaultChecked /> Nota interna (solo la firma)</label>
                <label className="flex items-center gap-2"><input type="radio" name="visibility" value="cliente" /> Mensaje al cliente (lo ve en su portal)</label>
              </div>
            </ActionForm>
            <ul className="mt-5 space-y-3">
              {data.notes.map((n) => (
                <li key={n.id} className={`rounded-xl p-3 text-sm ${n.visibility === "cliente" ? "bg-brand-soft" : "bg-paper"}`}>
                  <p className="text-xs text-ink-soft">
                    {n.visibility === "cliente" ? "Mensaje al cliente" : "Nota interna"} · {n.authorName} · {fmt(n.createdAt)}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap">{n.body}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className={box} id="documentos">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">Documentos</h2>
              <Link href={`/admin/solicitudes/${r.reference}/generar`} className="rounded-lg border border-line px-3 py-1.5 text-sm hover:bg-paper">
                Generar documento
              </Link>
            </div>
            {generated && (
              <p role="status" className="mt-3 rounded-lg bg-emerald-50 p-2.5 text-sm text-emerald-800">
                Documento generado en Word. Revísalo; cuando esté listo, conviértelo a PDF y súbelo abajo para el cliente. El Word queda interno.
              </p>
            )}
            {data.docs.length === 0 ? (
              <p className="mt-2 text-sm text-ink-soft">Aún no hay documentos.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line text-sm">
                {data.docs.map((d) => {
                  const fromFirm = d.uploadedBy.startsWith("firma:");
                  return (
                    <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                      <span className="min-w-0">
                        <a className="text-brand hover:underline" href={`/admin/documentos/${d.id}`}>{d.title ?? d.fileName}</a>
                        <span className="block text-xs text-ink-soft">
                          {d.title && `${d.fileName} · `}
                          {fromFirm ? `Firma (${d.uploadedBy.slice(6)})` : "Subido por el cliente"}
                          {d.templateVersion != null && ` · plantilla v${d.templateVersion}`} · {fmt(d.createdAt)}
                        </span>
                      </span>
                      {fromFirm && d.mimeType === WORD_MIME && !d.visibleToClient ? (
                        <span className="text-xs text-ink-soft">Word interno (al cliente se le entrega el PDF)</span>
                      ) : fromFirm ? (
                        <ActionForm
                          action={setDocumentVisibility}
                          submitLabel={d.visibleToClient ? "Ocultar al cliente" : "Compartir con el cliente"}
                          pendingLabel="…"
                          className="flex items-center gap-2"
                          buttonClassName={d.visibleToClient ? "rounded-lg border border-line px-3 py-1 text-xs" : "rounded-lg bg-ink px-3 py-1 text-xs font-medium text-white"}
                        >
                          <input type="hidden" name="docId" value={d.id} />
                          <input type="hidden" name="visible" value={d.visibleToClient ? "0" : "1"} />
                          <span className={`mt-3 text-xs ${d.visibleToClient ? "text-emerald-700" : "text-ink-soft"}`}>
                            {d.visibleToClient ? "Visible en el portal" : "Solo la firma"}
                          </span>
                        </ActionForm>
                      ) : (
                        <span className="text-xs text-ink-soft">Visible en el portal</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
            <details className="mt-4 rounded-xl border border-line p-4">
              <summary className="cursor-pointer text-sm font-semibold">Subir un documento para el cliente</summary>
              <ActionForm action={uploadForClient} submitLabel="Subir y compartir" pendingLabel="Subiendo…" className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <input type="hidden" name="requestId" value={r.id} />
                <label className="block sm:col-span-2">
                  <span className="text-ink-soft">Nombre que verá el cliente</span>
                  <input name="title" className={field} placeholder="Ej.: Comprobante de ingreso al Registro Mercantil" required />
                </label>
                <label className="block">
                  <span className="text-ink-soft">Archivo (PDF, JPG o PNG)</span>
                  <input type="file" name="file" accept=".pdf,.jpg,.jpeg,.png" className={field} required />
                </label>
                <label className="block">
                  <span className="text-ink-soft">Mensaje para el cliente (opcional)</span>
                  <input name="message" className={field} placeholder="Ya ingresamos la sociedad; estamos pendientes de la inscripción." />
                </label>
                <div className="flex flex-wrap gap-4 sm:col-span-2">
                  <label className="flex items-center gap-2"><input type="checkbox" name="watermark" /> Marca de agua &quot;Copia para el cliente&quot; (PDF)</label>
                  <label className="flex items-center gap-2"><input type="checkbox" name="notify" defaultChecked /> Avisar al cliente por correo</label>
                </div>
                <p className="text-xs text-ink-soft sm:col-span-2">No se aceptan archivos de Word: la versión editable queda solo en la firma.</p>
              </ActionForm>
            </details>
          </section>
        </div>

        <aside className="min-w-0 space-y-6">
          <PaymentSection requestId={r.id} reference={r.reference} isAdmin={staff.role === "admin"} serviceName={data.serviceName} box={box} />
          <section className={box}>
            <h2 className="font-semibold">Estado</h2>
            <ActionForm action={changeStatus} submitLabel="Guardar estado" className="mt-3 text-sm">
              <input type="hidden" name="id" value={r.id} />
              <select name="status" defaultValue={r.status} className={field}>
                {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
              </select>
              <label className="mt-3 block">
                <span className="text-ink-soft">Mensaje para el cliente (opcional)</span>
                <textarea name="message" rows={3} className={field} />
              </label>
            </ActionForm>
          </section>

          {(subView || credit) && (
            <section className={box} id="plan">
              <h2 className="font-semibold">Plan del cliente</h2>
              {subView && (
                <p className="mt-1 text-sm text-ink-soft">
                  {subView.plan.name} · {SUBSCRIPTION_STATUS_LABELS[subView.sub.status].toLowerCase()}
                </p>
              )}
              {credit ? (
                <>
                  <p className="mt-3 rounded-lg bg-emerald-50 p-2.5 text-sm text-emerald-800">Cubierta por el plan: {credit.allowanceName}.</p>
                  <ActionForm action={releaseCredit} submitLabel="Devolver el crédito" pendingLabel="…" className="text-sm" buttonClassName="rounded-lg border border-line px-3 py-1.5 text-xs">
                    <input type="hidden" name="requestId" value={r.id} />
                  </ActionForm>
                </>
              ) : subView?.sub.status !== "activa" ? (
                <p className="mt-2 text-sm text-ink-soft">El plan no está activo: no se pueden usar créditos.</p>
              ) : covering.length === 0 ? (
                <p className="mt-2 text-sm text-ink-soft">Este servicio no está incluido en el plan. Se cotiza aparte.</p>
              ) : (
                <ActionForm action={applyCredit} submitLabel="Cubrir con el plan" className="mt-3 space-y-2 text-sm">
                  <input type="hidden" name="requestId" value={r.id} />
                  {covering.map((a, i) => (
                    <label key={a.id} className={`flex items-center gap-2 ${hasBalance(a) ? "" : "text-ink-soft"}`}>
                      <input type="radio" name="allowanceId" value={a.id} disabled={!hasBalance(a)} defaultChecked={i === covering.findIndex(hasBalance)} />
                      {a.name} · {a.remaining == null ? "sin límite" : `quedan ${a.remaining} este ${a.period === "año" ? "año" : "mes"}`}
                    </label>
                  ))}
                </ActionForm>
              )}
            </section>
          )}

          <section className={box}>
            <h2 className="font-semibold">Abogado a cargo</h2>
            {staff.role !== "admin" ? (
              <p className="mt-2 text-sm">{assigned?.name ?? "Tú"} · Solo un administrador puede reasignar el caso.</p>
            ) : (
            <ActionForm action={assignRequest} submitLabel="Asignar" className="mt-3 text-sm">
              <input type="hidden" name="id" value={r.id} />
              <select name="assignee" defaultValue={r.assignedTo ?? ""} className={field}>
                <option value="">Sin asignar</option>
                {staffList.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} · {s.email} ({ROLE_LABELS[s.role as "admin" | "abogado"]})</option>
                ))}
              </select>
            </ActionForm>
            )}
          </section>

          <section className={box}>
            <h2 className="font-semibold">Historial</h2>
            <ol className="mt-3 space-y-2.5 text-sm">
              {data.events.map((e) => (
                <li key={e.id}>
                  <p>{describe(e.type, e.data)}</p>
                  <p className="text-xs text-ink-soft">{e.actor.replace(/^firma:/, "")} · {fmt(e.createdAt)}</p>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </>
  );
}

function describe(type: string, d: Record<string, unknown>) {
  const st = (s: unknown) => STATUS_LABELS[s as keyof typeof STATUS_LABELS] ?? String(s);
  switch (type) {
    case "creada": return "Solicitud recibida";
    case "pago_recibido": return `${d.parte === "anticipo" ? "Anticipo (50 %)" : d.parte === "saldo" ? "Saldo" : d.medio === "transferencia" ? "Pago por transferencia" : "Pago con tarjeta"} recibido: ${formatMoney(Number(d.amount), String(d.currency ?? "GTQ"))}${d.cuotas ? ` en ${d.cuotas} cuotas` : ""}`;
    case "fase": return d.accion === "hecha" ? `Fase completada: ${d.fase}` : `Empezó la fase: ${d.fase}`;
    case "retraso": return `Aviso de retraso (${d.fase}): ${d.motivo}`;
    case "documento_entregado": return `Documento entregado al cliente: ${d.titulo}${d.marcaDeAgua ? " (con marca de agua)" : ""}`;
    case "listo_para_firma": return "Aviso al cliente: documento listo para firma";
    case "firma_propuesta": return `El cliente propuso para la firma: ${d.opciones} (${d.forma === "visita" ? "visita del notario" : "en la oficina"})`;
    case "firma_agendada": return `Firma agendada: ${new Date(String(d.fecha)).toLocaleString("es-GT", { timeZone: "America/Guatemala", dateStyle: "medium", timeStyle: "short" })} · ${d.forma}`;
    case "comprobante": return `Comprobante compartido (${d.fase}): ${d.fileName}`;
    case "faltan_datos": return `Se pidió completar datos: ${d.nota}`;
    case "datos_aprobados": return "Datos confirmados como completos";
    case "cobro_enviado": return `Cobro enviado al cliente: ${formatMoney(Number(d.amount), String(d.currency ?? "GTQ"))}`;
    case "cobro_cancelado": return "Cobro pendiente cancelado";
    case "estado_cambiado": return `Estado: ${st(d.de)} → ${st(d.a)}`;
    case "documento": return `Documento en el portal: ${d.fileName}`;
    case "documento_generado": return `Documento generado: ${d.fileName}${d.borrador ? " (borrador)" : ""}`;
    case "etapa": return `Etapa: ${d.etapa}`;
    case "etapa_interna": return `Etapa (interna): ${d.etapa}`;
    case "plazo_agregado": return `Agenda: ${d.titulo}`;
    case "plazo_cumplido": return `Cumplido: ${d.titulo}`;
    case "plazo_cancelado": return `Cancelado: ${d.titulo}`;
    case "credito_usado": return `Cubierta por el plan: ${d.credito}`;
    case "credito_devuelto": return "Crédito del plan devuelto";
    case "documento_ocultado": return `Documento ocultado al cliente: ${d.fileName}`;
    case "requisitos": return d.reenvio ? "El cliente corrigió y reenvió los requisitos" : "El cliente envió los requisitos";
    case "llamada_pedida": return "El cliente pidió que lo llamen";
    case "asignada": return `Asignada: ${d.a}`;
    case "conflictos_revisados": return `Revisión de conflictos: ${RESULT_LABELS[d.resultado as keyof typeof RESULT_LABELS] ?? d.resultado}`;
    default: return type;
  }
}
