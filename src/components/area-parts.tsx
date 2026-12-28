import Link from "next/link";
import { RubroIcon } from "@/components/rubro-icon";
import { ServiceCard } from "@/components/service-card";
import type { ServiceCardData } from "@/lib/catalog";
import { SOCIETY_TYPES } from "@/db/data/conflictos";

/** Slug corto de un tema dentro de su área: "corporativo-constitucion-de-sociedades" → "constitucion-de-sociedades". */
export const groupSlug = (rubroSlug: string, areaSlug: string) =>
  areaSlug.startsWith(`${rubroSlug}-`) ? areaSlug.slice(rubroSlug.length + 1) : areaSlug;

type Group = { id: string; slug: string; name: string; services: ServiceCardData[] };

/**
 * Todos los servicios de un área, descritos y agrupados por tema. Los temas se abren y cierran
 * para que las áreas grandes no sean una lista larga (Pablo, 12 dic); el primero ya viene abierto.
 */
export function GroupList({ rubroSlug, groups }: { rubroSlug: string; groups: Group[] }) {
  if (groups.length === 1) {
    return (
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {groups[0].services.map((s) => <ServiceCard key={s.slug} {...s} />)}
      </div>
    );
  }
  return (
    <div className="mt-8 border-t border-line">
      {groups.map((g, i) => (
        <details key={g.id} id={groupSlug(rubroSlug, g.slug)} open={i === 0} className="group/tema scroll-mt-20 border-b border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-6 [&::-webkit-details-marker]:hidden">
            <span className="min-w-0">
              <span className="block text-2xl leading-snug sm:text-3xl sm:font-light">{g.name}</span>
              <span className="mt-1 block text-ink-soft group-open/tema:hidden">{g.services.map((s) => s.name).join(" · ")}</span>
            </span>
            <span className="flex shrink-0 items-center gap-4 text-ink-soft">
              <span className="hidden sm:inline">{g.services.length} {g.services.length === 1 ? "servicio" : "servicios"}</span>
              <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-full bg-paper text-2xl font-light text-ink transition group-open/tema:rotate-45">+</span>
            </span>
          </summary>
          <div className="grid gap-4 pb-10 pt-2 sm:grid-cols-2 lg:grid-cols-3">
            {g.services.map((s) => <ServiceCard key={s.slug} {...s} />)}
          </div>
        </details>
      ))}
    </div>
  );
}

/** Fila horizontal para saltar entre los temas del área sin volver atrás. */
export function GroupTabs({ rubroSlug, groups, current }: { rubroSlug: string; groups: Group[]; current: string }) {
  return (
    <nav aria-label="Temas del área" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
      {groups.map((g) => {
        const active = g.slug === current;
        return (
          <Link
            key={g.id}
            href={`/areas/${rubroSlug}/${groupSlug(rubroSlug, g.slug)}`}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 ${active ? "bg-ink text-white" : "bg-paper hover:bg-line"}`}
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
    <div className="mt-10 rounded-[28px] bg-paper p-6 sm:p-8">
      <p className="text-2xl">¿Qué tipo de sociedad te conviene?</p>
      <p className="mt-0.5 text-sm text-ink-soft">Por regla general se constituye una sociedad anónima. Estas son las opciones:</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {SOCIETY_TYPES.map((t) => (
          <li key={t.title} className="rounded-3xl bg-white p-5">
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
    <section className="mt-20 border-t border-line pt-10">
      <h2 className="text-2xl">Otras áreas</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {catalog
          .filter((x) => x.slug !== current)
          .map((x) => (
            <li key={x.id}>
              <Link href={`/areas/${x.slug}`} className="inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2 hover:bg-line">
                <RubroIcon slug={x.slug} className="h-4 w-4 text-brand" />
                {x.name}
              </Link>
            </li>
          ))}
      </ul>
    </section>
  );
}
