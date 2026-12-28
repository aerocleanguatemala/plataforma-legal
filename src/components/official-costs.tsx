import { COST_SOURCES, type CostSource, type ServiceCosts } from "@/db/data/costos-oficiales";

/** Detalle de los costos oficiales (timbres, registros, impuestos), separados de los honorarios de la firma. */
export function OfficialCosts({ costs }: { costs: ServiceCosts }) {
  const sources = [...new Set(costs.lineas.map((l) => l.fuente))].map((k): CostSource => COST_SOURCES[k]).filter((s) => s.label !== COST_SOURCES.firma.label);
  return (
    <details id="costos-oficiales" className="group/costos mt-5 scroll-mt-20 border-b border-t border-line">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-6 text-2xl [&::-webkit-details-marker]:hidden">
        Ver los costos oficiales
        <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-paper font-light transition group-open/costos:rotate-45">+</span>
      </summary>
      <div className="pb-8">
      {costs.lineas.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left">
            <thead className="text-sm text-ink-soft">
              <tr className="border-b border-line">
                <th className="py-3 pr-6 font-medium">Concepto</th>
                <th className="py-3 pr-6 font-medium">Monto</th>
                <th className="py-2 font-medium">Se paga a</th>
              </tr>
            </thead>
            <tbody>
              {costs.lineas.map((l) => (
                <tr key={l.concepto} className="border-b border-line/60 align-top last:border-0">
                  <td className="py-3 pr-6">{l.concepto}</td>
                  <td className="py-3 pr-6 font-medium tabular-nums">
                    {l.monto}
                    {l.confirmar && l.monto !== "Por confirmar" && (
                      <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-normal text-amber-900 ring-1 ring-amber-200">
                        por confirmar
                      </span>
                    )}
                  </td>
                  <td className="py-3 text-ink-soft">{l.paga}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {costs.nota && <p className="mt-5">{costs.nota}</p>}
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">
        {costs.lineas.length > 0 && "Montos de referencia. "}El abogado te confirma el total en tu cotización antes de pagar.
        {sources.length > 0 && (
          <>
            {" "}Fuente:{" "}
            {sources.map((s, i) => (
              <span key={s.label}>
                {i > 0 && "; "}
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-2 hover:text-ink">
                    {s.label}
                  </a>
                ) : (
                  s.label
                )}
              </span>
            ))}
            .
          </>
        )}
      </p>
      </div>
    </details>
  );
}
