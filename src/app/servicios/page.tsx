import type { Metadata } from "next";
import { getCatalog } from "@/lib/catalog";
import { ServiceCard } from "@/components/service-card";

export const metadata: Metadata = { title: "Servicios" };

export default async function ServiciosPage() {
  const catalog = await getCatalog();
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Servicios</h1>
      <p className="mt-3 max-w-2xl text-ink-soft">
        Cada servicio muestra qué incluye y cuánto tarda. Los precios separan honorarios, tasas e impuestos.
      </p>

      <nav aria-label="Rubros" className="sticky top-16 z-10 -mx-5 mt-6 overflow-x-auto border-b border-line bg-white/90 px-5 py-3 backdrop-blur">
        <ul className="flex gap-2 whitespace-nowrap text-sm">
          {catalog.map((c) => (
            <li key={c.id}>
              <a href={`#${c.slug}`} className="inline-block rounded-full border border-line px-3.5 py-1.5 hover:border-ink/30">
                {c.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {catalog.map((c) => (
        <section key={c.id} id={c.slug} className="mt-12 scroll-mt-32">
          <h2 className="text-2xl font-semibold tracking-tight">{c.name}</h2>
          <p className="mt-1 text-sm text-ink-soft">{c.description}</p>
          {c.areas.map((a) => (
            <div key={a.id} id={a.slug} className="mt-7 scroll-mt-32">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{a.name}</h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {a.services.map((s) => (
                  <ServiceCard key={s.slug} {...s} />
                ))}
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
