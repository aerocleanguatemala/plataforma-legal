import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { desc, eq } from "drizzle-orm";
import { clients, db, subscriptionPlans, subscriptions } from "@/db";
import { formatMoney } from "@/lib/quote/engine";
import { requireStaff } from "@/lib/staff";
import { SUBSCRIPTION_STATUS_LABELS } from "@/lib/subscriptions/data";
import { STATUS_STYLE } from "@/components/subscription-usage";

export const metadata: Metadata = { title: "Panel · Suscripciones", robots: { index: false } };

const fmt = (d: Date) => d.toLocaleDateString("es-GT", { timeZone: "America/Guatemala", dateStyle: "medium" });

export default function Page(props: PageProps<"/admin/suscripciones">) {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-5 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Suscripciones</h1>
      <p className="mt-1 text-sm text-ink-soft">Las solicitudes de plan llegan aquí. Se activan desde la ficha del cliente, después de acordar el cobro.</p>
      <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
        <List {...props} />
      </Suspense>
    </div>
  );
}

async function List({ searchParams }: PageProps<"/admin/suscripciones">) {
  const staff = await requireStaff("/admin/suscripciones", { adminOnly: true });
  const sp = await searchParams;
  const estado = typeof sp.estado === "string" && sp.estado in SUBSCRIPTION_STATUS_LABELS ? (sp.estado as keyof typeof SUBSCRIPTION_STATUS_LABELS) : null;
  const rows = await db
    .select({ s: subscriptions, clientName: clients.name, planName: subscriptionPlans.name, price: subscriptionPlans.priceMonthly, currency: subscriptionPlans.currency })
    .from(subscriptions)
    .innerJoin(clients, eq(subscriptions.clientId, clients.id))
    .innerJoin(subscriptionPlans, eq(subscriptions.planId, subscriptionPlans.id))
    .where(estado ? eq(subscriptions.status, estado) : undefined)
    .orderBy(desc(subscriptions.createdAt))
    .limit(300);

  return (
    <>
      {staff.role === "admin" && (
        <Link href="/admin/planes" className="mt-4 inline-block rounded-lg border border-line px-4 py-2 text-sm hover:bg-paper">Editar planes y créditos</Link>
      )}
      <nav className="mt-6 flex flex-wrap gap-2 text-sm">
        {[null, ...Object.keys(SUBSCRIPTION_STATUS_LABELS)].map((k) => (
          <Link
            key={k ?? "todas"}
            href={k ? `/admin/suscripciones?estado=${k}` : "/admin/suscripciones"}
            className={`rounded-full px-3 py-1 ring-1 ring-line ${estado === k ? "bg-ink text-white" : "hover:bg-paper"}`}
          >
            {k ? SUBSCRIPTION_STATUS_LABELS[k as keyof typeof SUBSCRIPTION_STATUS_LABELS] : "Todas"}
          </Link>
        ))}
      </nav>
      {rows.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-line p-10 text-center text-ink-soft">No hay suscripciones{estado ? " en ese estado" : ""}.</p>
      ) : (
        <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm">
          <thead className="text-xs text-ink-soft">
            <tr><th className="py-2 pr-3">Cliente</th><th className="pr-3">Plan</th><th className="pr-3">Estado</th><th className="pr-3">Desde</th><th>Contacto</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map(({ s, clientName, planName, price, currency }) => (
              <tr key={s.id}>
                <td className="py-2.5 pr-3"><Link href={`/admin/clientes/${s.clientId}#suscripcion`} className="font-medium text-brand hover:underline">{clientName}</Link></td>
                <td className="pr-3">{planName} <span className="block text-xs text-ink-soft">{price == null ? "precio por confirmar" : `${formatMoney(price, currency)}/mes`}</span></td>
                <td className="pr-3"><span className={`rounded-full px-2 py-0.5 text-xs ring-1 ${STATUS_STYLE[s.status]}`}>{SUBSCRIPTION_STATUS_LABELS[s.status]}</span></td>
                <td className="pr-3">{s.startedAt ? fmt(s.startedAt) : `pedida ${fmt(s.createdAt)}`}</td>
                <td>{s.contactName} <span className="block text-xs text-ink-soft">{s.contactEmail}</span></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  );
}
