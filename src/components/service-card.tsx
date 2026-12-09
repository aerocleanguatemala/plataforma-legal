import Link from "next/link";
import { PriceTag, DraftBadge } from "./price-tag";

export function ServiceCard(s: {
  slug: string;
  name: string;
  summary: string;
  estimatedTime: string;
  pricingType: "fixed" | "variable" | "custom";
  from: number | null;
  currency: string;
  isDraft: boolean;
}) {
  return (
    <Link
      href={`/servicios/${s.slug}`}
      className="group flex flex-col justify-between rounded-2xl border border-line bg-white p-5 transition hover:-translate-y-0.5 hover:border-ink/20 hover:shadow-lg hover:shadow-ink/5"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-semibold tracking-tight">{s.name}</h3>
          {s.isDraft && <DraftBadge />}
        </div>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">{s.summary}</p>
      </div>
      <div className="mt-5 flex items-end justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <PriceTag pricingType={s.pricingType} from={s.from} currency={s.currency} />
          <span className="text-xs text-ink-soft">{s.estimatedTime}</span>
        </div>
        <span className="text-sm font-medium text-brand group-hover:translate-x-0.5 transition">Ver →</span>
      </div>
    </Link>
  );
}
