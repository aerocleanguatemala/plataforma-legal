import Link from "next/link";
import { RubroIcon } from "@/components/rubro-icon";
import { TrustNote } from "@/components/trust-note";
import { SOCIETY_TYPES } from "@/db/data/conflictos";

/** Slug corto de un tema dentro de su área: "corporativo-constitucion-de-sociedades" → "constitucion-de-sociedades". */
export const groupSlug = (rubroSlug: string, areaSlug: string) =>
  areaSlug.startsWith(`${rubroSlug}-`) ? areaSlug.slice(rubroSlug.length + 1) : areaSlug;

export function AreaHeader({ slug, name, description, small = false }: { slug: string; name: string; description: string; small?: boolean }) {
  return (
    <header className="mt-5 flex items-start gap-4">
      <span className={`grid shrink-0 place-items-center rounded-2xl bg-brand text-white ${small ? "h-11 w-11" : "h-14 w-14"}`}>
        <RubroIcon slug={slug} className={small ? "h-5 w-5" : "h-7 w-7"} />
      </span>
      <div>
        <h1 className={`font-semibold tracking-tight ${small ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl"}`}>{name}</h1>
        <p className="mt-2 max-w-2xl text-lg text-ink-soft">{description}</p>
        <TrustNote className="mt-3" />
      </div>
    </header>
  );
}

type Group = { id: string; slug: string; name: string; services: { slug: string; name: string; summary?: string }[] };

/** Cuadros de los temas de un área: cada uno abre solo sus servicios (en vez de una lista larga). */
export function GroupGrid({ rubroSlug, groups }: { rubroSlug: string; groups: Group[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {groups.map((g) => {
        // Un tema con un solo servicio lleva directo a ese servicio.
        const only = g.services.length === 1 ? g.services[0] : null;
        return (
          <li key={g.id} className="flex">
            <Link
              href={only ? `/servicios/${only.slug}` : `/areas/${rubroSlug}/${groupSlug(rubroSlug, g.slug)}`}
              className="group flex w-full flex-col rounded-2xl border border-line bg-white p-5 transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lg hover:shadow-ink/5"
            >
              <h3 className="font-semibold leading-snug tracking-tight">{g.name}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">
                {only
                  ? only.summary
                  : g.services
                      .slice(0, 3)
                      .map((s) => s.name)
                      .join(" · ")}
                {g.services.length > 3 && " · y más"}
              </p>
              <div className="mt-4 flex items-center justify-between text-sm">
                <span className="text-xs font-medium text-ink-soft">
                  {only ? only.name : `${g.services.length} servicios`}
                </span>
                <span className="font-medium text-brand transition group-hover:translate-x-0.5">Ver →</span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Fila horizontal para saltar entre los temas del área sin volver atrás. */
export function GroupTabs({ rubroSlug, groups, current }: { rubroSlug: string; groups: Group[]; current: string }) {
  return (
    <nav aria-label="Temas del área" className="-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-1 text-sm [scrollbar-width:none]">
      {groups.map((g) => {
        const active = g.slug === current;
        return (
          <Link
            key={g.id}
            href={`/areas/${rubroSlug}/${groupSlug(rubroSlug, g.slug)}`}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 ring-1 ${active ? "bg-ink text-white ring-ink" : "ring-line hover:ring-ink/30"}`}
          >
            {g.name} <span className={active ? "text-white/70" : "text-ink-soft"}>{g.services.length}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function SocietyTypes() {
  return (
    <div className="mt-6 rounded-2xl bg-paper p-5 ring-1 ring-line">
      <p className="font-medium">¿Qué tipo de sociedad te conviene?</p>
      <p className="mt-0.5 text-sm text-ink-soft">Por regla general se constituye una sociedad anónima. Estas son las opciones:</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {SOCIETY_TYPES.map((t) => (
          <li key={t.title} className="rounded-xl bg-white p-4 ring-1 ring-line">
            <p className="flex flex-wrap items-center gap-2 font-medium">
              {t.title}
              {t.badge && <span className="rounded-full bg-brand px-2 py-0.5 text-xs font-medium text-white">{t.badge}</span>}
            </p>
            <p className="mt-1 text-sm text-ink-soft">{t.body}</p>
            {t.service && (
              <Link href={`/servicios/${t.service}`} className="mt-2 inline-block text-sm font-medium text-brand hover:underline">
                {t.service.startsWith("constitucion") ? "Ver precio y pedirla →" : "Hablar con un abogado →"}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function OtherAreas({ catalog, current }: { catalog: { id: string; slug: string; name: string }[]; current: string }) {
  return (
    <section className="mt-14 border-t border-line pt-8">
      <h2 className="text-sm font-semibold text-ink-soft">Otras áreas</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {catalog
          .filter((x) => x.slug !== current)
          .map((x) => (
            <li key={x.id}>
              <Link href={`/areas/${x.slug}`} className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-1.5 text-sm hover:border-ink/30">
                <RubroIcon slug={x.slug} className="h-4 w-4 text-brand" />
                {x.name}
              </Link>
            </li>
          ))}
      </ul>
    </section>
  );
}
