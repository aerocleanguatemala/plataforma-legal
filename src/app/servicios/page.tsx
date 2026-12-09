import type { Metadata } from "next";
import { getCatalog } from "@/lib/catalog";
import { ServiceCard } from "@/components/service-card";

export const metadata: Metadata = { title: "Servicios" };

export default async function ServiciosPage() {
  const catalog = await getCatalog();
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Servicios</h1>
      <p className="mt-3 max-w-2xl text-ink-soft">
        Cada servicio muestra qué incluye, cuánto tarda y cuánto cuesta. Los precios separan honorarios, tasas e impuestos.
      </p>
      {catalog.map((c) => (
        <section key={c.id} id={c.slug} className="mt-12 scroll-mt-24">
          <h2 className="text-xl font-semibold tracking-tight">{c.name}</h2>
          <p className="mt-1 text-sm text-ink-soft">{c.description}</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {c.services.map((s) => (
              <ServiceCard key={s.slug} {...s} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
