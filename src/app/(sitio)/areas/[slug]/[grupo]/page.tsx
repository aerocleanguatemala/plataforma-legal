import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCatalog } from "@/lib/catalog";
import { ServiceCard } from "@/components/service-card";
import { GroupTabs, OtherAreas, SocietyTypes, groupSlug } from "@/components/area-parts";
import { PageHero } from "@/components/page-hero";
import { CAPITULOS, fotoDe } from "@/db/data/portada";

export async function generateStaticParams() {
  return (await getCatalog()).flatMap((c) => c.areas.map((a) => ({ slug: c.slug, grupo: groupSlug(c.slug, a.slug) })));
}

async function find(slug: string, grupo: string) {
  const catalog = await getCatalog();
  const c = catalog.find((x) => x.slug === slug);
  const g = c?.areas.find((a) => groupSlug(c.slug, a.slug) === grupo);
  return { catalog, c, g };
}

export async function generateMetadata({ params }: PageProps<"/areas/[slug]/[grupo]">): Promise<Metadata> {
  const { slug, grupo } = await params;
  const { c, g } = await find(slug, grupo);
  return c && g ? { title: `${g.name} · ${c.name}` } : {};
}

export default function GroupPage({ params }: PageProps<"/areas/[slug]/[grupo]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-5 py-10 text-ink-soft">Cargando…</div>}>
      <GroupDetail params={params} />
    </Suspense>
  );
}

/** Los servicios de un solo tema (p. ej. "Constitución de sociedades"), con atajos a los demás temas del área. */
async function GroupDetail({ params }: { params: PageProps<"/areas/[slug]/[grupo]">["params"] }) {
  const { slug, grupo } = await params;
  const { catalog, c, g } = await find(slug, grupo);
  if (!c || !g) notFound();
  return (
    <>
      <PageHero
        foto={fotoDe(c.slug, g.slug)}
        title={g.name}
        description={CAPITULOS.find((x) => x.tema === g.slug)?.texto ?? c.description}
        crumbs={[{ href: "/servicios", label: "Servicios" }, { href: `/areas/${c.slug}`, label: c.name }]}
        trust
      />
      <div className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
      {c.areas.length > 1 && <GroupTabs rubroSlug={c.slug} groups={c.areas} current={g.slug} />}
      {g.slug === "corporativo-constitucion-de-sociedades" && <SocietyTypes />}
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {g.services.map((s) => (
          <ServiceCard key={s.slug} {...s} />
        ))}
      </div>
      <OtherAreas catalog={catalog} current={c.slug} />
      </div>
    </>
  );
}
