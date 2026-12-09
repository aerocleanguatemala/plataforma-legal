import { formatMoney } from "@/lib/quote/engine";

export function PriceTag({
  pricingType,
  from,
  currency,
  priceConfirmed,
}: {
  pricingType: "fixed" | "variable" | "custom";
  from: number | null;
  currency: string;
  priceConfirmed: boolean;
}) {
  if (!priceConfirmed) {
    return <span className="text-sm font-medium text-ink-soft">Precio por confirmar</span>;
  }
  if (pricingType === "custom" || from === null) {
    return <span className="text-sm font-medium text-ink">Cotización personalizada</span>;
  }
  return (
    <span className="text-sm text-ink-soft">
      {pricingType === "variable" ? "Desde " : ""}
      <span className="font-semibold text-ink">{formatMoney(from, currency)}</span>
      <span className="text-xs"> IVA incl.</span>
    </span>
  );
}

export function DraftBadge() {
  return (
    <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
      Borrador
    </span>
  );
}
