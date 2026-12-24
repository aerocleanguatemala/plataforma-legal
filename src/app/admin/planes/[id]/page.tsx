import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { asc, eq } from "drizzle-orm";
import { db, serviceAreas, serviceCategories, services } from "@/db";
import { PlanEditor } from "@/components/plan-editor";
import { requireStaff } from "@/lib/staff";
import { getPlan } from "@/lib/subscriptions/data";

export const metadata: Metadata = { title: "Panel · Plan", robots: { index: false } };

export default function Page(props: PageProps<"/admin/planes/[id]">) {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-5 py-8">
      <Link href="/admin/planes" className="text-sm text-ink-soft hover:text-ink">← Planes</Link>
      <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
        <Editor {...props} />
      </Suspense>
    </div>
  );
}

async function Editor({ params }: PageProps<"/admin/planes/[id]">) {
  const { id } = await params;
  await requireStaff(`/admin/planes/${id}`, { adminOnly: true });
  const isNew = id === "nuevo";
  const plan = isNew ? null : /^[0-9a-f-]{36}$/.test(id) ? await getPlan({ id }) : null;
  if (!isNew && !plan) notFound();

  const rows = await db
    .select({ id: services.id, name: services.name, category: serviceCategories.name, area: serviceAreas.name })
    .from(services)
    .innerJoin(serviceCategories, eq(services.categoryId, serviceCategories.id))
    .leftJoin(serviceAreas, eq(services.areaId, serviceAreas.id))
    .where(eq(services.active, true))
    .orderBy(asc(serviceCategories.sortOrder), asc(serviceAreas.sortOrder), asc(services.sortOrder), asc(services.name));
  const groups: { category: string; services: { id: string; name: string; area: string | null }[] }[] = [];
  for (const r of rows) {
    let g = groups.find((x) => x.category === r.category);
    if (!g) groups.push((g = { category: r.category, services: [] }));
    g.services.push({ id: r.id, name: r.name, area: r.area });
  }

  return (
    <>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">{plan?.name ?? "Nuevo plan"}</h1>
      <PlanEditor
        id={plan?.id ?? "nuevo"}
        name={plan?.name ?? ""}
        description={plan?.description ?? ""}
        price={plan?.priceMonthly == null ? "" : String(plan.priceMonthly / 100)}
        features={plan?.features.join("\n") ?? ""}
        restrictions={plan?.restrictions.join("\n") ?? ""}
        isDraft={plan?.isDraft ?? true}
        active={plan?.active ?? false}
        sortOrder={plan?.sortOrder ?? 0}
        allowances={plan?.allowances.map((a) => ({ id: a.id, name: a.name, quantity: a.quantity, period: a.period, serviceIds: a.serviceIds })) ?? []}
        groups={groups}
      />
    </>
  );
}
