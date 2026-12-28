import type { ReactNode } from "react";
import type { RequestPhase } from "@/db";

const fmtDateTime = (d: Date) => d.toLocaleString("es-GT", { timeZone: "America/Guatemala", dateStyle: "full", timeStyle: "short" });
const fmtDay = (d: Date) => d.toLocaleDateString("es-GT", { timeZone: "America/Guatemala", dateStyle: "medium" });

/** Las fases del trámite como las ve el cliente: dónde va, qué sigue, tiempos estimados, retrasos, firma y comprobantes. */
export function PhaseTracker({
  phases,
  lawyer,
  docHref,
  docNames,
  signingSlot,
}: {
  phases: RequestPhase[];
  lawyer: { name: string } | null;
  docHref: (id: string) => string;
  docNames: Record<string, string>;
  /** Bloque para coordinar la firma, debajo de la fase de firma cuando está en curso. */
  signingSlot?: ReactNode;
}) {
  if (!phases.length) return null;
  const done = phases.filter((p) => p.status === "hecha").length;
  const current = phases.find((p) => p.status === "en_curso");
  const pct = Math.round((done / phases.length) * 100);
  return (
    <section id="fases" className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">¿En qué va mi trámite?</h2>
          <p className="mt-0.5 text-sm text-ink-soft">
            {current ? `Fase ${current.position + 1} de ${phases.length}: ${current.label}` : done === phases.length ? "Trámite completado" : "Por empezar"}
          </p>
        </div>
        <div className="rounded-xl bg-paper px-3 py-2 text-sm ring-1 ring-line">
          <p className="text-xs text-ink-soft">Tu abogado a cargo</p>
          <p className="font-medium">{lawyer?.name ?? "Lo asignamos en cuanto recibamos tus datos"}</p>
        </div>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-paper ring-1 ring-line">
        <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${Math.max(pct, 4)}%` }} />
      </div>
      <ol className="mt-5 space-y-0">
        {phases.map((p, i) => {
          const last = i === phases.length - 1;
          const dot =
            p.status === "hecha"
              ? "bg-brand text-white"
              : p.status === "en_curso"
                ? "bg-white text-brand ring-2 ring-brand"
                : "bg-paper text-ink-soft ring-1 ring-line";
          return (
            <li key={p.id} className="relative flex gap-4 pb-5">
              {!last && <span className={`absolute left-[13px] top-7 h-[calc(100%-1.5rem)] w-0.5 ${p.status === "hecha" ? "bg-brand" : "bg-line"}`} />}
              <span className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${dot}`}>
                {p.status === "hecha" ? "✓" : i + 1}
              </span>
              <div className="min-w-0 flex-1 pt-0.5 text-sm">
                <p className={`font-medium ${p.status === "pendiente" ? "text-ink-soft" : ""}`}>
                  {p.label}
                  {p.status === "en_curso" && <span className="ml-2 rounded-full bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand">En curso</span>}
                </p>
                {p.status !== "hecha" && <p className="mt-0.5 text-ink-soft">{p.description}</p>}
                <p className="mt-0.5 text-xs text-ink-soft">
                  {p.status === "hecha" && p.completedAt
                    ? `Lista el ${fmtDay(p.completedAt)}`
                    : p.estimate
                      ? `Tiempo estimado: ${p.estimate}`
                      : null}
                </p>
                {p.scheduledAt && (
                  <p className="mt-2 rounded-lg bg-paper p-2.5 ring-1 ring-line">
                    <span className="font-medium">Firma confirmada:</span> {fmtDateTime(p.scheduledAt)}
                    {p.scheduleDetail && <span className="block text-ink-soft">{p.scheduleDetail}</span>}
                  </p>
                )}
                {p.kind === "firma" && p.status === "en_curso" && signingSlot}
                {p.documentId && (
                  <a href={docHref(p.documentId)} className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 font-medium text-emerald-900 ring-1 ring-emerald-200 hover:underline">
                    📄 {docNames[p.documentId] ?? "Ver comprobante"}
                  </a>
                )}
                {p.clientNote && p.status === "en_curso" && (
                  <p className="mt-2 rounded-lg bg-amber-50 p-2.5 text-amber-950 ring-1 ring-amber-200">
                    <span className="font-medium">Aviso:</span> {p.clientNote}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <p className="text-xs text-ink-soft">
        Los tiempos son estimados. Cuando un paso depende de una institución pública (Registro, SAT, tribunales), puede tardar más; si pasa, te avisamos aquí y por correo.
      </p>
    </section>
  );
}
