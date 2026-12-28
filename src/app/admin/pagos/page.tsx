import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { desc, eq } from "drizzle-orm";
import { db, payments, serviceRequests } from "@/db";
import { requireStaff } from "@/lib/staff";
import { formatMoney } from "@/lib/quote/engine";
import { onlinePayments, providerName } from "@/lib/payments";

export const metadata: Metadata = { title: "Panel · Pagos", robots: { index: false } };

const STATUS = {
  pendiente: ["Pendiente", "bg-paper text-ink-soft ring-line"],
  pagado: ["Pagado", "bg-emerald-50 text-emerald-800 ring-emerald-200"],
  fallido: ["Fallido", "bg-red-50 text-red-800 ring-red-200"],
  expirado: ["Expirado", "bg-paper text-ink-soft ring-line"],
  cancelado: ["Cancelado", "bg-paper text-ink-soft ring-line"],
} as const;

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-5">
      <h1 className="text-2xl font-semibold tracking-tight">Pagos</h1>
      <p className="mt-1 text-sm text-ink-soft">Pagos de servicios y de planes, por transferencia o con tarjeta.</p>
      <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
        <List />
      </Suspense>
    </div>
  );
}

async function List() {
  await requireStaff("/admin/pagos", { adminOnly: true });
  const rows = await db
    .select({ p: payments, reference: serviceRequests.reference })
    .from(payments)
    .leftJoin(serviceRequests, eq(serviceRequests.id, payments.requestId))
    .orderBy(desc(payments.createdAt))
    .limit(300);
  const paid = rows.filter((x) => x.p.status === "pagado");
  const month = new Date();
  month.setDate(1);
  month.setHours(0, 0, 0, 0);
  const thisMonth = paid.filter((x) => x.p.paidAt && x.p.paidAt >= month).reduce((n, x) => n + x.p.amountCents, 0);
  const pending = rows.filter((x) => x.p.status === "pendiente").reduce((n, x) => n + x.p.amountCents, 0);
  return (
    <>
      {providerName() === "prueba" && (
        <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          La pasarela está en <strong>modo de prueba</strong>: los pagos se simulan y no se cobra dinero. Para cobrar de verdad, configura PAYMENT_PROVIDER y las llaves de la pasarela.
        </p>
      )}
      {!onlinePayments() && (
        <p className="mt-6 rounded-xl bg-paper p-4 text-sm ring-1 ring-line">
          El pago con tarjeta está apagado. Cuando llegue una transferencia, regístrala en la ficha de la solicitud o, si es de un plan, en la ficha del cliente.
        </p>
      )}
      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-line p-5">
          <dt className="text-sm text-ink-soft">Cobrado este mes</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">{formatMoney(thisMonth, "GTQ")}</dd>
        </div>
        <div className="rounded-2xl border border-line p-5">
          <dt className="text-sm text-ink-soft">Cobros pendientes de pago</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">{formatMoney(pending, "GTQ")}</dd>
        </div>
      </dl>
      {rows.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-line p-10 text-center text-ink-soft">Todavía no hay pagos.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-paper text-left text-ink-soft">
              <tr>
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Concepto</th>
                <th className="px-4 py-3 font-medium">Solicitud</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 text-right font-medium">Monto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map(({ p, reference }) => (
                <tr key={p.id}>
                  <td className="whitespace-nowrap px-4 py-3 text-ink-soft">{(p.paidAt ?? p.createdAt).toLocaleDateString("es-GT", { timeZone: "America/Guatemala", dateStyle: "medium" })}</td>
                  <td className="px-4 py-3">{p.description}<span className="block text-xs text-ink-soft">{p.payerEmail}</span></td>
                  <td className="px-4 py-3">
                    {reference ? <Link href={`/admin/solicitudes/${reference}#pago`} className="font-mono text-brand">{reference}</Link> : <span className="text-ink-soft">Plan</span>}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs ring-1 ${STATUS[p.status][1]}`}>{STATUS[p.status][0]}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">{formatMoney(p.amountCents, p.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
