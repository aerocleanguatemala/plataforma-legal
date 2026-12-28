import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCatalog } from "@/lib/catalog";
import { ServiceCard } from "@/components/service-card";
import { RubroIcon } from "@/components/rubro-icon";
import { GroupList, OtherAreas } from "@/components/area-parts";
import { PageHero } from "@/components/page-hero";
import { fotoDe } from "@/db/data/portada";
import { CONFLICT_BRANCHES, CONFLICT_CHOICES } from "@/db/data/conflictos";
import { RELATED_SERVICES } from "@/db/data/rubros";

export async function generateStaticParams() {
  return (await getCatalog()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/areas/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = (await getCatalog()).find((x) => x.slug === slug);
  return c ? { title: c.name, description: c.description } : {};
}

export default function AreaPage({ params }: PageProps<"/areas/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-5 py-10 text-ink-soft">Cargando…</div>}>
      <AreaDetail params={params} />
    </Suspense>
  );
}

async function AreaDetail({ params }: { params: PageProps<"/areas/[slug]">["params"] }) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const c = catalog.find((x) => x.slug === slug);
  if (!c) notFound();
  return (
    <>
      <PageHero
        foto={fotoDe(c.slug)}
        title={c.name}
        description={c.description}
        crumbs={[{ href: "/", label: "Inicio" }, { href: "/servicios", label: "Servicios" }]}
        trust
      />
      <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      {c.slug === "resolucion-de-conflictos" && (
        <section className="mb-16 rounded-[28px] bg-paper p-6 sm:p-10">
          <h2 className="text-3xl sm:text-4xl">¿Qué conflicto tienes?</h2>
          <p className="mt-1 text-ink-soft">Elige lo que más se parece. No necesitas saber el nombre legal: cuéntanos qué pasa y un abogado te dice cómo seguir.</p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CONFLICT_CHOICES.map((ch) => (
              <li key={ch.title}>
                <Link
                  href={`/servicios/${ch.service}`}
                  className="flex h-full items-start gap-3 rounded-3xl bg-white p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/10"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
                    <RubroIcon slug={ch.icon} className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-medium">{ch.title}</span>
                    <span className="mt-0.5 block text-sm text-ink-soft">{ch.help}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-ink-soft">
            <span className="font-medium text-ink">Lo que atendemos:</span> {CONFLICT_BRANCHES.join(" · ")}.
          </p>
        </section>
      )}

        <section>
          <h2 className="text-3xl sm:text-4xl">{c.slug === "resolucion-de-conflictos" ? "Todos los procesos" : `Los ${c.count} servicios`}</h2>
          {c.areas.length > 1 && <p className="mt-2 text-lg text-ink-soft">Abre un tema para ver qué es cada servicio, cuánto tarda y cuánto cuesta.</p>}
          <GroupList rubroSlug={c.slug} groups={c.areas} />
        </section>

      {RELATED_SERVICES[c.slug] && (
        <section className="mt-16">
          <h2 className="text-3xl">{RELATED_SERVICES[c.slug].title}</h2>
          <p className="mt-1 text-sm text-ink-soft">{RELATED_SERVICES[c.slug].note}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {RELATED_SERVICES[c.slug].slugs
              .map((sl) => catalog.flatMap((x) => x.areas.flatMap((a) => a.services)).find((s) => s.slug === sl))
              .filter((s) => !!s)
              .map((s) => (
                <ServiceCard key={s.slug} {...s} />
              ))}
          </div>
        </section>
      )}

      <OtherAreas catalog={catalog} current={c.slug} />
      </div>
    </>
  );
}
