import { COST_SOURCES, type CostSource, type ServiceCosts } from "@/db/data/costos-oficiales";

/** Costos oficiales (timbres, registros, impuestos), separados de los honorarios de la firma. */
export function OfficialCosts({ costs }: { costs: ServiceCosts }) {
  const sources = [...new Set(costs.lineas.map((l) => l.fuente))].map((k): CostSource => COST_SOURCES[k]).filter((s) => s.label !== COST_SOURCES.firma.label);
  return (
    <section id="costos-oficiales" className="rounded-2xl border border-line p-5 sm:p-6">
      <h2 className="text-lg font-semibold tracking-tight">Costos oficiales</h2>
      <p className="mt-1 text-sm text-ink-soft">
        Son pagos al Estado o a una institución (timbres, registros, impuestos). Se pagan aparte de nuestros honorarios y
        los fija la ley, no la firma.
      </p>
      {costs.lineas.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className="text-xs text-ink-soft">
              <tr className="border-b border-line">
                <th className="py-2 pr-4 font-medium">Concepto</th>
                <th className="py-2 pr-4 font-medium">Monto</th>
                <th className="py-2 font-medium">Se paga a</th>
              </tr>
            </thead>
            <tbody>
              {costs.lineas.map((l) => (
                <tr key={l.concepto} className="border-b border-line/60 align-top last:border-0">
                  <td className="py-2 pr-4">{l.concepto}</td>
                  <td className="py-2 pr-4 font-medium tabular-nums">
                    {l.monto}
                    {l.confirmar && l.monto !== "Por confirmar" && (
                      <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-normal text-amber-900 ring-1 ring-amber-200">
                        por confirmar
                      </span>
                    )}
                  </td>
                  <td className="py-2 text-ink-soft">{l.paga}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {costs.nota && <p className="mt-3 text-sm">{costs.nota}</p>}
      <p className="mt-3 text-xs leading-relaxed text-ink-soft">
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
    </section>
  );
}
