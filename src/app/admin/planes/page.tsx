import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { eq, sql } from "drizzle-orm";
import { db, subscriptions } from "@/db";
import { formatMoney } from "@/lib/quote/engine";
import { requireStaff } from "@/lib/staff";
import { getAllPlans } from "@/lib/subscriptions/data";

export const metadata: Metadata = { title: "Panel · Planes", robots: { index: false } };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-5 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Planes de suscripción</h1>
          <p className="mt-1 text-sm text-ink-soft">Mensualidad y créditos por tipo de servicio. El cobro se registra fuera de la plataforma por ahora.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/suscripciones" className="rounded-lg border border-line px-4 py-2 text-sm">Suscripciones</Link>
          <Link href="/admin/planes/nuevo" className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-black">Nuevo plan</Link>
        </div>
      </div>
      <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
        <List />
      </Suspense>
    </div>
  );
}

async function List() {
  await requireStaff("/admin/planes", { adminOnly: true });
  const [plans, counts] = await Promise.all([
    getAllPlans(),
    db
      .select({ planId: subscriptions.planId, n: sql<number>`count(*)::int` })
      .from(subscriptions)
      .where(eq(subscriptions.status, "activa"))
      .groupBy(subscriptions.planId),
  ]);
  if (plans.length === 0) return <p className="mt-8 rounded-2xl border border-dashed border-line p-10 text-center text-ink-soft">Aún no hay planes.</p>;
  return (
    <ul className="mt-6 grid gap-4 md:grid-cols-3">
      {plans.map((p) => (
        <li key={p.id} className="rounded-2xl border border-line p-5 text-sm">
          <div className="flex items-start justify-between gap-2">
            <Link href={`/admin/planes/${p.id}`} className="text-base font-semibold text-brand hover:underline">{p.name}</Link>
            <span className={`rounded-full px-2 py-0.5 text-xs ring-1 ${p.active ? "bg-emerald-50 text-emerald-800 ring-emerald-200" : "bg-paper text-ink-soft ring-line"}`}>
              {p.active ? "Visible" : "Oculto"}
            </span>
          </div>
          <p className="mt-1 text-ink-soft">
            {p.priceMonthly == null ? "Precio por confirmar" : `${formatMoney(p.priceMonthly, p.currency)} al mes`}
            {p.isDraft && " · borrador"}
          </p>
          <ul className="mt-3 space-y-1">
            {p.allowances.map((a) => (
              <li key={a.id}>{a.quantity ?? "Sin límite"} · {a.name} <span className="text-ink-soft">({a.serviceIds.length} servicios)</span></li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-ink-soft">{counts.find((c) => c.planId === p.id)?.n ?? 0} suscripciones activas</p>
        </li>
      ))}
    </ul>
  );
}
