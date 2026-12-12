import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCatalog } from "@/lib/catalog";
import { ServiceCard } from "@/components/service-card";
import { RubroIcon } from "@/components/rubro-icon";
import { TrustNote } from "@/components/trust-note";
import { CONFLICT_BRANCHES, CONFLICT_CHOICES, SOCIETY_TYPES } from "@/db/data/conflictos";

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

      <header className="mt-5 flex items-start gap-4">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-brand text-white">
          <RubroIcon slug={c.slug} className="h-7 w-7" />
        </span>
        <div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{c.name}</h1>
          <p className="mt-2 max-w-2xl text-lg text-ink-soft">{c.description}</p>
          <TrustNote className="mt-3" />
        </div>
      </header>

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
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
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

      {c.areas.length > 1 && (
        <nav aria-label="Secciones" className="mt-6 flex flex-wrap gap-2 text-sm">
          {c.areas.map((a) => (
            <a key={a.id} href={`#${a.slug}`} className="rounded-full border border-line px-3.5 py-1.5 hover:border-ink/30">
              {a.name}
            </a>
          ))}
        </nav>
      )}

      {c.areas.map((a) => (
        <section key={a.id} id={a.slug} className="mt-10 scroll-mt-24">
          {c.areas.length > 1 && <h2 className="text-lg font-semibold tracking-tight">{a.name}</h2>}
          {a.slug === "corporativo-constitucion-de-sociedades" && (
            <div className="mt-3 rounded-2xl bg-paper p-5 ring-1 ring-line">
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
          )}
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {a.services.map((s) => (
              <ServiceCard key={s.slug} {...s} />
            ))}
          </div>
        </section>
      ))}

      <section className="mt-14 border-t border-line pt-8">
        <h2 className="text-sm font-semibold text-ink-soft">Otras áreas</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {catalog
            .filter((x) => x.slug !== c.slug)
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
    </div>
  );
}
