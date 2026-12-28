import type { SubscriptionView } from "@/lib/subscriptions/data";
import { formatMoney } from "@/lib/quote/engine";

export const STATUS_STYLE = {
  solicitada: "bg-amber-50 text-amber-900 ring-amber-200",
  activa: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  pausada: "bg-paper text-ink-soft ring-line",
  cancelada: "bg-paper text-ink-soft ring-line",
} as const;

const day = (d: Date) => d.toLocaleDateString("es-GT", { timeZone: "America/Guatemala", day: "numeric", month: "long" });

/** Saldo de créditos del periodo actual. Lo usan la ficha del cliente (firma) y el portal (cliente). */
export function SubscriptionUsage({ v, showServices = false }: { v: SubscriptionView; showServices?: boolean }) {
  const { plan, period } = v;
  return (
    <div className="text-sm">
      <p>
        <span className="font-medium">{plan.name}</span>
        <span className="text-ink-soft"> · {plan.priceMonthly == null ? "precio por confirmar" : `${formatMoney(plan.priceMonthly, plan.currency)} al mes + IVA`}</span>
      </p>
      {period && (
        <p className="mt-1 text-ink-soft">
          Mes {period.number}: del {day(period.start)} al {day(new Date(period.end.getTime() - 1))}. Los créditos se renuevan el {day(period.end)}.
        </p>
      )}
      <ul className="mt-3 space-y-3">
        {v.allowances.map((a) => {
          const pct = a.quantity ? Math.min(100, Math.round((a.used / a.quantity) * 100)) : 0;
          return (
            <li key={a.id}>
              <div className="flex justify-between gap-2">
                <span>{a.name}{a.period === "año" && <span className="text-ink-soft"> (al año)</span>}</span>
                <span className="tabular-nums text-ink-soft">
                  {a.quantity == null ? `${a.used} usados · sin límite` : `${a.used} de ${a.quantity} usados`}
                </span>
              </div>
              {a.quantity != null && (
                <div className="mt-1 h-1.5 rounded-full bg-paper ring-1 ring-line">
                  <div className="h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
                </div>
              )}
              {showServices && a.serviceNames.length > 0 && (
                <details className="mt-1 text-xs text-ink-soft">
                  <summary className="cursor-pointer">Qué incluye ({a.serviceNames.length})</summary>
                  <p className="mt-1">{a.serviceNames.join(" · ")}</p>
                </details>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
