import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog } from "@/lib/catalog";
import { ServiceSearch } from "@/components/service-search";
import { RubroGrid } from "@/components/rubro-grid";

export const metadata: Metadata = { title: "Servicios" };

export default async function ServiciosPage() {
  const catalog = await getCatalog();
  const total = catalog.reduce((n, c) => n + c.count, 0);
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Servicios</h1>
      <p className="mt-3 max-w-2xl text-ink-soft">
        {total} servicios en {catalog.length} áreas. Elige un área para ver qué incluye cada servicio, cuánto tarda y cuánto cuesta.
      </p>
      <ServiceSearch className="mt-6 max-w-2xl" />
      <div className="mt-8">
        <RubroGrid rubros={catalog} />
      </div>
      <div className="mt-10 rounded-2xl bg-paper p-6 text-sm">
        <p className="font-medium">¿No sabes en qué área está lo que necesitas?</p>
        <p className="mt-1 text-ink-soft">
          Cuéntanos tu situación en palabras sencillas.{" "}
          <Link href="/#necesito" className="font-medium text-brand">Buscar por situación →</Link>
        </p>
      </div>
    </div>
  );
}
