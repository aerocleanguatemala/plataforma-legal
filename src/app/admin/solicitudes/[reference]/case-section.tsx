import { ActionForm } from "@/components/action-form";
import type { CaseDeadline } from "@/db/schema";
import { BUCKET_LABELS, bucketOf, localDate } from "@/lib/cases/dates";
import { formatDue, KIND_LABELS } from "@/lib/cases/format";
import { addDeadline, saveCaseFile, updateDeadline } from "./case-actions";

const box = "rounded-2xl border border-line p-5";
const field = "mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-brand";
const BUCKET_STYLE = {
  vencido: "bg-red-50 text-red-800 ring-red-200",
  hoy: "bg-amber-50 text-amber-900 ring-amber-200",
  manana: "bg-amber-50 text-amber-900 ring-amber-200",
  semana: "bg-brand-soft text-ink ring-line",
  despues: "bg-paper text-ink-soft ring-line",
} as const;

export function CaseSection(props: {
  requestId: string;
  isLitigation: boolean;
  caseFile: { caseNumber: string; court: string; stage: string; opposingCounsel: string; stageVisibleToClient: boolean } | null;
  deadlines: CaseDeadline[];
  staff: { id: string; name: string }[];
  defaultResponsible: string | null;
}) {
  const f = props.caseFile;
  const now = new Date();
  const staffName = (id: string | null) => props.staff.find((s) => s.id === id)?.name ?? "Sin responsable";
  return (
    <section className={box} id="expediente">
      <h2 className="font-semibold">Expediente y agenda</h2>
      <ActionForm action={saveCaseFile} submitLabel="Guardar expediente" className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
        <input type="hidden" name="requestId" value={props.requestId} />
        <label>Número de expediente<input name="caseNumber" defaultValue={f?.caseNumber} className={field} /></label>
        <label>{props.isLitigation ? "Juzgado, tribunal u órgano" : "Registro u oficina"}<input name="court" defaultValue={f?.court} className={field} /></label>
        <label>Etapa actual<input name="stage" defaultValue={f?.stage} className={field} placeholder="Escriba la etapa en sus palabras" /></label>
        {props.isLitigation && <label>Abogado de la contraparte<input name="opposingCounsel" defaultValue={f?.opposingCounsel} className={field} /></label>}
        <label className="flex items-center gap-2 sm:col-span-2">
          <input type="checkbox" name="stageVisibleToClient" defaultChecked={f?.stageVisibleToClient ?? true} /> El cliente ve la etapa en su portal
        </label>
      </ActionForm>

      <h3 className="mt-6 border-t border-line pt-4 font-medium">Audiencias y plazos</h3>
      <p className="text-xs text-ink-soft">Las fechas las ingresa el abogado. La plataforma no calcula plazos legales.</p>
      {props.deadlines.length === 0 ? (
        <p className="mt-2 text-sm text-ink-soft">Sin fechas registradas.</p>
      ) : (
        <ul className="mt-3 divide-y divide-line text-sm" data-plazos>
          {props.deadlines.map((d) => {
            const b = d.status === "pendiente" ? bucketOf(d.dueAt, now) : null;
            return (
              <li key={d.id} className="flex flex-wrap items-start justify-between gap-2 py-2.5">
                <div className={d.status === "pendiente" ? "" : "text-ink-soft line-through"}>
                  <p>
                    <span className="font-medium">{KIND_LABELS[d.kind]}:</span> {d.title}
                    {b && <span className={`ml-2 rounded-full px-2 py-0.5 text-xs no-underline ring-1 ${BUCKET_STYLE[b]}`}>{BUCKET_LABELS[b]}</span>}
                  </p>
                  <p className="text-xs text-ink-soft">
                    {formatDue(d)}{d.location && ` · ${d.location}`} · {staffName(d.responsibleId)}
                    {d.visibleToClient ? " · visible al cliente" : ""}
                    {d.status !== "pendiente" && ` · ${d.status}`}
                  </p>
                  {d.notes && <p className="text-xs text-ink-soft">{d.notes}</p>}
                </div>
                <div className="flex gap-1">
                  {(d.status === "pendiente"
                    ? [["cumplido", "Cumplido"], ["cancelado", "Cancelar"], [d.visibleToClient ? "ocultar" : "mostrar", d.visibleToClient ? "Ocultar al cliente" : "Mostrar al cliente"]]
                    : [["pendiente", "Reabrir"]]
                  ).map(([op, label]) => (
                    <ActionForm key={op} action={updateDeadline} submitLabel={label} pendingLabel="…" buttonClassName="rounded-lg border border-line px-2 py-1 text-xs hover:bg-paper">
                      <input type="hidden" name="id" value={d.id} />
                      <input type="hidden" name="op" value={op} />
                    </ActionForm>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <details className="mt-4 rounded-xl bg-paper p-4 text-sm">
        <summary className="cursor-pointer font-medium">Agregar audiencia o plazo</summary>
        <ActionForm action={addDeadline} submitLabel="Agregar a la agenda" className="mt-3 grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="requestId" value={props.requestId} />
          <label>Tipo
            <select name="kind" className={`${field} bg-white`} defaultValue="audiencia">
              {Object.entries(KIND_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label>Descripción<input name="title" required className={`${field} bg-white`} placeholder="Audiencia de conciliación" /></label>
          <label>Fecha<input name="date" type="date" required min={localDate(new Date(now.getTime() - 365 * 864e5))} className={`${field} bg-white`} /></label>
          <label>Hora (opcional)<input name="time" type="time" className={`${field} bg-white`} /></label>
          <label>Lugar<input name="location" className={`${field} bg-white`} /></label>
          <label>Responsable
            <select name="responsibleId" defaultValue={props.defaultResponsible ?? ""} className={`${field} bg-white`}>
              <option value="">Sin responsable</option>
              {props.staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          <label className="sm:col-span-2">Notas internas<input name="notes" className={`${field} bg-white`} /></label>
          <label className="flex items-center gap-2 sm:col-span-2"><input type="checkbox" name="visibleToClient" /> Mostrar al cliente en su portal (sin las notas)</label>
        </ActionForm>
      </details>
    </section>
  );
}
