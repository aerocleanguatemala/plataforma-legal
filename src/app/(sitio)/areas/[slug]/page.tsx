import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCatalog } from "@/lib/catalog";
import { ServiceCard } from "@/components/service-card";
import { RubroIcon } from "@/components/rubro-icon";
import { AreaHeader, GroupGrid, OtherAreas } from "@/components/area-parts";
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
    <div className="mx-auto max-w-6xl px-5 py-10">
      <nav className="text-sm text-ink-soft">
        <Link href="/servicios" className="hover:text-ink">Servicios</Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{c.name}</span>
      </nav>

      <AreaHeader slug={c.slug} name={c.name} description={c.description} />

      {c.slug === "resolucion-de-conflictos" && (
        <section className="mt-8 rounded-3xl bg-paper p-5 ring-1 ring-line sm:p-7">
          <h2 className="text-xl font-semibold tracking-tight">¿Qué conflicto tienes?</h2>
          <p className="mt-1 text-ink-soft">Elige lo que más se parece. No necesitas saber el nombre legal: cuéntanos qué pasa y un abogado te dice cómo seguir.</p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CONFLICT_CHOICES.map((ch) => (
              <li key={ch.title}>
                <Link
                  href={`/servicios/${ch.service}`}
                  className="flex h-full items-start gap-3 rounded-2xl bg-white p-4 ring-1 ring-line transition hover:ring-brand/50 hover:shadow-sm"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">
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

      {c.areas.length > 1 ? (
        <section className="mt-10">
          <h2 className="text-lg font-semibold tracking-tight">{c.slug === "resolucion-de-conflictos" ? "O busca por tipo de proceso" : "Elige un tema"}</h2>
          <div className="mt-4">
            <GroupGrid rubroSlug={c.slug} groups={c.areas} />
          </div>
        </section>
      ) : (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {c.areas[0]?.services.map((s) => (
            <ServiceCard key={s.slug} {...s} />
          ))}
        </div>
      )}

      {RELATED_SERVICES[c.slug] && (
        <section className="mt-10">
          <h2 className="text-lg font-semibold tracking-tight">{RELATED_SERVICES[c.slug].title}</h2>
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
  );
}
