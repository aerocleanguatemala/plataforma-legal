import { asc, eq } from "drizzle-orm";
import { db, documents } from "@/db";
import { ActionForm } from "@/components/action-form";
import { getPhases } from "@/lib/phases";
import { advance, delay, receipt, signing } from "./phase-actions";

const field = "mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-brand";
const fmt = (d: Date) => d.toLocaleString("es-GT", { timeZone: "America/Guatemala", dateStyle: "medium", timeStyle: "short" });
const STATUS = { hecha: "Hecha", en_curso: "En curso", pendiente: "Pendiente" } as const;

/** Fases del trámite que ve el cliente. El abogado las avanza, agenda la firma, adjunta comprobantes e informa retrasos. */
export async function PhaseSection({ requestId, box }: { requestId: string; box: string }) {
  const [phases, docs] = await Promise.all([
    getPhases(requestId),
    db.select({ id: documents.id, fileName: documents.fileName }).from(documents).where(eq(documents.requestId, requestId)).orderBy(asc(documents.createdAt)),
  ]);
  if (!phases.length) return null;
  const current = phases.find((p) => p.status === "en_curso");
  const firma = phases.find((p) => p.kind === "firma");
  const receiptPhases = phases.filter((p) => p.kind === "comprobante" && p.status !== "pendiente");
  const names = Object.fromEntries(docs.map((d) => [d.id, d.fileName]));

  return (
    <section className={box} id="fases">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Fases que ve el cliente</h2>
        <span className="text-xs text-ink-soft">
          {phases.filter((p) => p.status === "hecha").length} de {phases.length} hechas
        </span>
      </div>
      <ol className="mt-3 space-y-1.5 text-sm">
        {phases.map((p, i) => (
          <li key={p.id} className={`flex flex-wrap items-baseline justify-between gap-2 rounded-lg px-3 py-2 ${p.status === "en_curso" ? "bg-brand-soft/60 ring-1 ring-brand/30" : ""}`}>
            <span className={p.status === "pendiente" ? "text-ink-soft" : ""}>
              {i + 1}. {p.label}
              {p.scheduledAt && <span className="block text-xs text-ink-soft">Firma: {fmt(p.scheduledAt)} · {p.scheduleDetail}</span>}
              {p.documentId && <span className="block text-xs text-ink-soft">Comprobante: {names[p.documentId] ?? "documento"}</span>}
              {p.clientNote && p.status === "en_curso" && <span className="block text-xs text-amber-800">Aviso al cliente: {p.clientNote}</span>}
            </span>
            <span className="text-xs text-ink-soft">
              {STATUS[p.status]}
              {p.completedAt && ` · ${fmt(p.completedAt)}`}
            </span>
          </li>
        ))}
      </ol>

      {current && (
        <div className="mt-4 grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
          <ActionForm action={advance} submitLabel={`Completar "${current.label}"`} pendingLabel="Guardando…">
            <input type="hidden" name="requestId" value={requestId} />
            <p className="text-sm text-ink-soft">
              Marca la fase actual como hecha y empieza la siguiente. El cliente recibe un aviso.
              {current.kind === "revision" && " Para la revisión de datos, mejor usa \"Datos completos\" en Requisitos."}
            </p>
          </ActionForm>
          <ActionForm action={delay} submitLabel="Avisar retraso" buttonClassName="rounded-lg px-4 py-2 text-sm font-medium text-amber-900 ring-1 ring-amber-300 hover:bg-amber-50">
            <input type="hidden" name="requestId" value={requestId} />
            <label className="block text-sm">
              <span className="text-ink-soft">Motivo del retraso (lo ve el cliente)</span>
              <textarea name="reason" rows={2} className={field} placeholder="Ej.: El Registro Mercantil está con atraso en las inscripciones esta semana." />
            </label>
          </ActionForm>
        </div>
      )}

      {firma && firma.status !== "hecha" && (
        <div className="mt-4 border-t border-line pt-4">
          <h3 className="text-sm font-semibold">Coordinar la firma</h3>
          {firma.status === "pendiente" && (
            <p className="mt-1 text-xs text-ink-soft">Cuando completes la fase anterior, al cliente le llega &quot;Tu documento ya está listo para firma&quot; y puede proponer fechas.</p>
          )}
          {firma.status === "en_curso" && !firma.signingRequest && !firma.scheduledAt && (
            <p className="mt-1 text-xs text-ink-soft">Avisamos al cliente que el documento está listo. Esperando que proponga fechas (o agéndala tú directamente).</p>
          )}
          {firma.signingRequest && (
            <div className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-950 ring-1 ring-emerald-200">
              <p className="font-medium">Lo que propuso el cliente</p>
              <ul className="mt-1 list-inside list-disc">
                {firma.signingRequest.options.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
              <p className="mt-1">
                {firma.signingRequest.mode === "oficina" ? "En nuestra oficina" : `Visita del notario: ${firma.signingRequest.address ?? ""}`}
                {" · "}Firman: {firma.signingRequest.signers}
              </p>
              {firma.signingRequest.note && <p className="mt-1 text-emerald-900/80">Nota: {firma.signingRequest.note}</p>}
            </div>
          )}
          <ActionForm action={signing} submitLabel={firma.scheduledAt ? "Cambiar fecha de firma" : "Agendar firma"} className="mt-2 grid gap-3 sm:grid-cols-3">
            <input type="hidden" name="requestId" value={requestId} />
            <label className="text-sm">
              <span className="text-ink-soft">Fecha y hora</span>
              <input type="datetime-local" name="when" className={field} required />
            </label>
            <label className="text-sm">
              <span className="text-ink-soft">Forma</span>
              <select name="mode" className={field} defaultValue={firma.signingRequest?.mode === "visita" ? "domicilio" : "oficina"}>
                <option value="oficina">En nuestra oficina</option>
                <option value="envio">Envío a firma</option>
                <option value="domicilio">A domicilio u oficina del cliente</option>
              </select>
            </label>
            <label className="text-sm">
              <span className="text-ink-soft">Detalle (opcional)</span>
              <input name="detail" className={field} placeholder="Dirección, quién firma…" />
            </label>
          </ActionForm>
        </div>
      )}

      {receiptPhases.length > 0 && (
        <div className="mt-4 border-t border-line pt-4">
          <h3 className="text-sm font-semibold">Comprobantes para el cliente</h3>
          <ActionForm action={receipt} submitLabel="Compartir comprobante" className="mt-2 grid gap-3 sm:grid-cols-3">
            <input type="hidden" name="requestId" value={requestId} />
            <label className="text-sm">
              <span className="text-ink-soft">Fase</span>
              <select name="phaseId" className={field}>
                {receiptPhases.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="text-ink-soft">Subir comprobante</span>
              <input type="file" name="file" accept=".pdf,.jpg,.jpeg,.png,.docx" className={field} />
            </label>
            <label className="text-sm">
              <span className="text-ink-soft">…o elegir uno ya subido</span>
              <select name="documentId" className={field} defaultValue="">
                <option value="">—</option>
                {docs.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.fileName}
                  </option>
                ))}
              </select>
            </label>
          </ActionForm>
        </div>
      )}
    </section>
  );
}
