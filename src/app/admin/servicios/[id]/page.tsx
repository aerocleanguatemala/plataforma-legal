import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { asc, desc, eq, and } from "drizzle-orm";
import { db, services, serviceAreas, serviceCategories, auditLog } from "@/db";
import { requireStaff } from "@/lib/staff";
import { pricingConfigSchema } from "@/lib/quote/types";
import { ServiceEditor } from "./service-editor";

export const metadata: Metadata = { title: "Panel · Editar servicio", robots: { index: false } };

export default function Page({ params }: PageProps<"/admin/servicios/[id]">) {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-5 py-8">
      <Link href="/admin/servicios" className="text-sm text-ink-soft hover:text-ink">← Servicios y precios</Link>
      <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
        <Editor params={params} />
      </Suspense>
    </div>
  );
}

async function Editor({ params }: { params: PageProps<"/admin/servicios/[id]">["params"] }) {
  await requireStaff("/admin/servicios", { adminOnly: true });
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();

  const [service] = await db.select().from(services).where(eq(services.id, id));
  if (!service) notFound();

  const [areas, history] = await Promise.all([
    db
      .select({ id: serviceAreas.id, name: serviceAreas.name, rubro: serviceCategories.name })
      .from(serviceAreas)
      .innerJoin(serviceCategories, eq(serviceAreas.categoryId, serviceCategories.id))
      .orderBy(asc(serviceCategories.sortOrder), asc(serviceAreas.sortOrder)),
    db
      .select()
      .from(auditLog)
      .where(and(eq(auditLog.entity, "service"), eq(auditLog.entityId, id)))
      .orderBy(desc(auditLog.createdAt))
      .limit(10),
  ]);

  return (
    <>
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{service.name}</h1>
        {service.active && (
          <Link href={`/servicios/${service.slug}`} target="_blank" className="text-sm font-medium text-brand">
            Ver ficha pública ↗
          </Link>
        )}
      </div>
      <ServiceEditor
        service={{ ...service, pricing: pricingConfigSchema.parse(service.pricing) }}
        areas={areas}
      />
      {history.length > 0 && (
        <section className="mt-10">
          <h2 className="text-sm font-semibold">Historial de cambios</h2>
          <ul className="mt-2 space-y-1 text-sm text-ink-soft">
            {history.map((h) => (
              <li key={h.id}>
                {h.createdAt.toLocaleString("es-GT", { timeZone: "America/Guatemala", dateStyle: "short", timeStyle: "short" })} ·{" "}
                {h.actor} · {((h.data.campos as string[]) ?? []).join(", ")}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
