import Link from "next/link";
import type { ServiceCardData } from "@/lib/catalog";
import { PriceTag, DraftBadge } from "./price-tag";

/** Un servicio del catálogo: nombre, explicación, precio y plazo. */
export function ServiceCard(s: ServiceCardData) {
  return (
    <Link
      href={`/servicios/${s.slug}`}
      className="group flex flex-col justify-between rounded-3xl bg-paper p-6 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl hover:shadow-ink/10"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-xl leading-snug">{s.name}</h3>
          {s.isDraft && <DraftBadge />}
        </div>
        <p className="mt-2 leading-relaxed text-ink-soft">{s.summary}</p>
      </div>
      <div className="mt-6 flex items-end justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <PriceTag pricingType={s.pricingType} from={s.from} currency={s.currency} priceConfirmed={s.priceConfirmed} />
          <span className="text-sm text-ink-soft">{s.estimatedTime}</span>
        </div>
        <span className="font-medium text-brand">Ver <span className="inline-block transition group-hover:translate-x-1">›</span></span>
      </div>
    </Link>
  );
}
