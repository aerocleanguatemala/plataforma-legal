import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { asc, eq } from "drizzle-orm";
import { db, services, serviceCategories, serviceAreas } from "@/db";
import { requireStaff } from "@/lib/staff";
import { startingPrice, formatMoney } from "@/lib/quote/engine";
import { pricingConfigSchema } from "@/lib/quote/types";

export const metadata: Metadata = { title: "Panel · Servicios", robots: { index: false } };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-5 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Servicios y precios</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Edita contenido y precios sin programar. Un servicio con &quot;Precio por confirmar&quot; recibe solicitudes, pero el cliente no ve montos.
      </p>
      <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
        <List />
      </Suspense>
    </div>
  );
}

async function List() {
  await requireStaff("/admin/servicios", { adminOnly: true });
  const rows = await db
    .select({ s: services, cat: serviceCategories.name, area: serviceAreas.name })
    .from(services)
    .innerJoin(serviceCategories, eq(services.categoryId, serviceCategories.id))
    .leftJoin(serviceAreas, eq(services.areaId, serviceAreas.id))
    .orderBy(asc(serviceCategories.sortOrder), asc(serviceAreas.sortOrder), asc(services.sortOrder));

  const total = rows.length;
  const confirmed = rows.filter((r) => r.s.priceConfirmed).length;
  const active = rows.filter((r) => r.s.active).length;
  const groups = Map.groupBy(rows, (r) => r.cat);

  return (
    <>
      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        <Stat label="Servicios" value={total} />
        <Stat label="Visibles al público" value={active} />
        <Stat label="Con precio confirmado" value={confirmed} />
      </div>
      {[...groups.entries()].map(([cat, items]) => (
        <section key={cat} className="mt-10">
          <h2 className="font-semibold">{cat}</h2>
          <div className="mt-3 overflow-x-auto rounded-2xl border border-line">
            <table className="w-full text-left text-sm">
              <thead className="bg-paper text-xs text-ink-soft">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Servicio</th>
                  <th className="px-4 py-2.5 font-medium">Área</th>
                  <th className="px-4 py-2.5 font-medium">Plan</th>
                  <th className="px-4 py-2.5 font-medium">Precio</th>
                  <th className="px-4 py-2.5 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map(({ s, area }) => {
                  const from = startingPrice(pricingConfigSchema.parse(s.pricing));
                  return (
                    <tr key={s.id} className="hover:bg-paper/60">
                      <td className="px-4 py-2.5">
                        <Link href={`/admin/servicios/${s.id}`} className="font-medium text-brand hover:underline">{s.name}</Link>
                      </td>
                      <td className="px-4 py-2.5 text-ink-soft">{area ?? "—"}</td>
                      <td className="px-4 py-2.5 text-ink-soft">{s.recommendation ?? "—"}</td>
                      <td className="px-4 py-2.5 tabular-nums">
                        {s.pricingType === "custom" || from === null ? "A la medida" : `${s.pricingType === "variable" ? "Desde " : ""}${formatMoney(from, "GTQ")}`}
                        {!s.priceConfirmed && <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-800 ring-1 ring-amber-200">Por confirmar</span>}
                      </td>
                      <td className="px-4 py-2.5">
                        {s.active ? (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-800 ring-1 ring-emerald-200">Visible</span>
                        ) : (
                          <span className="rounded-full bg-paper px-2 py-0.5 text-xs text-ink-soft ring-1 ring-line">Oculto</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-line px-4 py-2.5">
      <span className="text-ink-soft">{label}: </span>
      <span className="font-semibold tabular-nums">{value}</span>
    </div>
  );
}
