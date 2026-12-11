import { formatMoney } from "@/lib/quote/engine";

/** Desglose y total de un pago, tal como lo ve el cliente antes de pagar. */
export function PaymentSummary({ lines, total, currency }: { lines: { label: string; amount: number }[]; total: number; currency: string }) {
  return (
    <div className="rounded-2xl border border-line bg-paper p-5 text-sm">
      {lines.length > 1 && (
        <dl className="space-y-1.5">
          {lines.map((l) => (
            <div key={l.label} className="flex justify-between gap-4">
              <dt className="text-ink-soft">{l.label}</dt>
              <dd className="tabular-nums">{formatMoney(l.amount, currency)}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className={`flex justify-between gap-4 text-base font-semibold ${lines.length > 1 ? "mt-3 border-t border-line pt-3" : ""}`}>
        <span>Total a pagar</span>
        <span className="tabular-nums">{formatMoney(total, currency)}</span>
      </div>
    </div>
  );
}

export function CardLogos() {
  return (
    <p className="mt-3 flex items-center justify-center gap-2 text-xs text-ink-soft">
      <span aria-hidden="true">🔒</span> Visa · Mastercard · American Express
    </p>
  );
}
