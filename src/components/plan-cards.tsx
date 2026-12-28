import Link from "next/link";
import { formatMoney } from "@/lib/quote/engine";
import type { PlanWithAllowances } from "@/lib/subscriptions/data";
import { planTermsHref } from "@/lib/subscriptions/terms-link";

/** "Registro de marca (gastos aparte)" → nombre y nota por separado. */
export function splitName(name: string) {
  const m = name.match(/^(.*?)\s*\(([^)]*)\)(.*)$/);
  return m ? { label: (m[1] + m[3]).trim(), note: m[2] } : { label: name, note: "" };
}

/** Tarjetas de los planes sobre fondo negro. El plan del medio va resaltado. `full` agrega servicios cubiertos y restricciones. */
export function PlanCards({ plans, full = false }: { plans: PlanWithAllowances[]; full?: boolean }) {
  return (
    <ul className="grid items-stretch gap-5 lg:grid-cols-3">
      {plans.map((p, i) => {
        const star = plans.length === 3 && i === 1;
        const soft = star ? "text-ink/75" : "text-white/70";
        const accent = star ? "text-ink" : "text-gold";
        const line = star ? "border-ink/20" : "border-white/15";
        const yearly = p.features.find((f) => f.startsWith("Pago anual"));
        // Los beneficios que empiezan con un número repiten los créditos de arriba.
        const features = p.features.filter((f) => f !== yearly && !/^\d/.test(f));
        return (
          <li
            key={p.id}
            className={`relative flex flex-col overflow-hidden rounded-[28px] p-7 sm:p-9 ${
              star ? "bg-linear-to-br from-[#f3d59a] via-gold to-[#b98a3c] text-ink lg:-my-5 lg:py-14" : "border border-white/15 bg-white/[0.07] text-white backdrop-blur-xl"
            }`}
          >
            <div className="flex min-h-7 items-center justify-between gap-3">
              <h3 className="titulo-marca text-xl">{p.name}</h3>
              {star && <span className="rounded-full bg-ink px-3 py-1 text-xs font-medium text-white">Recomendado</span>}
            </div>
            <p className={`mt-3 leading-relaxed lg:min-h-[4.9rem] ${soft}`}>{p.description}</p>
            {p.priceMonthly == null ? (
              <p className="mt-6 text-3xl font-light">Precio por confirmar</p>
            ) : (
              <p className="mt-6 flex flex-wrap items-baseline gap-x-2">
                <span className="text-6xl font-light tabular-nums tracking-tight">{formatMoney(p.priceMonthly, p.currency).replace(/\.00$/, "").replace(/\s/g, "")}</span>
                <span className={soft}>al mes + IVA</span>
              </p>
            )}
            {yearly && <p className={`mt-2 text-sm ${soft}`}>{yearly.replace(" Pídelo a la firma.", "")}</p>}

            <ul className={`mt-7 border-t ${line}`}>
              {p.allowances.map((a) => {
                const { label, note } = splitName(a.name);
                return (
                  <li key={a.id} className={`grid grid-cols-[3.2rem_1fr] items-center gap-x-3 border-b py-3.5 ${line}`}>
                    <span className={`text-4xl font-light tabular-nums ${accent}`}>{a.quantity ?? "∞"}</span>
                    <span className="leading-snug">
                      {label} <span className={soft}>{a.period === "año" ? "al año" : "al mes"}</span>
                      {note && <span className={`block text-sm ${soft}`}>{note}</span>}
                      {full && a.serviceNames.length > 0 && (
                        <details className={`mt-1 text-sm ${soft}`}>
                          <summary className="cursor-pointer underline underline-offset-4">Ver servicios</summary>
                          <p className="mt-2">{a.serviceNames.join(" · ")}</p>
                        </details>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
            <ul className="mt-6 space-y-2.5">
              {features.map((f) => (
                <li key={f} className="flex gap-3 leading-snug">
                  <span aria-hidden="true" className={accent}>✓</span>
                  {f}
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-9">
              <Link
                href={`/planes/${p.slug}`}
                className={`block rounded-full px-6 py-4 text-center text-lg font-medium transition ${star ? "bg-ink text-white hover:bg-black" : "bg-white text-ink hover:bg-gold"}`}
              >
                Quiero este plan
              </Link>
              {p.restrictions.length > 0 &&
                (full ? (
                  <details className={`mt-5 text-sm ${soft}`}>
                    <summary className="cursor-pointer text-center">Gastos no incluidos. Aplican restricciones</summary>
                    <ul className="mt-3 list-disc space-y-1.5 pl-4">
                      {p.restrictions.map((r) => <li key={r}>{r}</li>)}
                    </ul>
                  </details>
                ) : (
                  <p className={`mt-5 text-center text-sm ${soft}`}>Gastos no incluidos. Aplican restricciones.</p>
                ))}
              {full && (
                <p className="mt-3 text-center text-sm">
                  <Link href={planTermsHref(p.slug)} className="underline underline-offset-4">Términos y condiciones del plan {p.name}</Link>
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Tabla para comparar los créditos de los planes, armada con los mismos datos de las tarjetas. */
export function PlanCompare({ plans }: { plans: PlanWithAllowances[] }) {
  // "Documentos" y "Documentos (incluye actas…)", o "Litigio" y "Litigios", son la misma fila.
  const key = (name: string) => name.split(/[\s(]/)[0].toLowerCase().replace(/s$/, "");
  const rows = new Map<string, string>();
  for (const a of plans.flatMap((p) => p.allowances)) if (!rows.has(key(a.name))) rows.set(key(a.name), splitName(a.name).label.split(/,| en línea/)[0]);
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left">
        <thead>
          <tr className="border-b border-ink/25">
            <th scope="col" className="py-4 pr-4 font-normal text-ink-soft">Qué incluye</th>
            {plans.map((p) => <th key={p.id} scope="col" className="px-4 py-4 text-xl font-normal">{p.name}</th>)}
          </tr>
        </thead>
        <tbody>
          {[...rows].map(([k, label]) => (
            <tr key={k} className="border-b border-line">
              <th scope="row" className="py-5 pr-4 font-normal">{label}</th>
              {plans.map((p) => {
                const a = p.allowances.find((x) => key(x.name) === k);
                return (
                  <td key={p.id} className="px-4 py-5">
                    {a ? <><span className="text-3xl font-light tabular-nums">{a.quantity ?? "Sin límite"}</span> <span className="text-sm text-ink-soft">{a.period === "año" ? "al año" : "al mes"}</span></> : <span className="text-ink-soft">No incluido</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
