import Link from "next/link";
import { RubroIcon } from "./rubro-icon";

type RubroTile = { id: string; slug: string; name: string; description: string; count: number; areas: { id: string; name: string }[] };

/** Cuadros de los rubros del catálogo: al tocar uno se abren sus servicios en /areas/[slug]. */
export function RubroGrid({ rubros }: { rubros: RubroTile[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {rubros.map((c) => (
        <li key={c.id} className="flex">
          <Link
            href={`/areas/${c.slug}`}
            className="group flex w-full flex-col rounded-2xl border border-line bg-white p-5 transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lg hover:shadow-ink/5"
          >
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white">
                <RubroIcon slug={c.slug} />
              </span>
              <h3 className="font-semibold leading-snug tracking-tight">{c.name}</h3>
            </div>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-soft">{c.description}</p>
            {c.areas.length > 1 && (
              <p className="mt-3 text-xs text-ink-soft">{c.areas.map((a) => a.name).join(" · ")}</p>
            )}
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-xs font-medium text-ink-soft">{c.count} servicios</span>
              <span className="font-medium text-brand transition group-hover:translate-x-0.5">Ver servicios →</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
