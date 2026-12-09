import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { and, desc, eq, isNull, type SQL } from "drizzle-orm";
import { db, serviceCategories, serviceRequests, services, user } from "@/db";
import { StatusPill } from "@/components/status-pill";
import { formatMoney } from "@/lib/quote/engine";
import { STATUS_LABELS, STATUSES, type RequestStatus } from "@/lib/requests/status";
import { requireStaff } from "@/lib/staff";

export const metadata: Metadata = { title: "Panel · Solicitudes", robots: { index: false } };

const FILTERS = { todas: "Todas", mias: "Asignadas a mí", sin_asignar: "Sin asignar" } as const;

export default function AdminPage(props: PageProps<"/admin">) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Solicitudes</h1>
      <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
        <RequestList {...props} />
      </Suspense>
    </div>
  );
}

async function RequestList({ searchParams }: PageProps<"/admin">) {
  const staff = await requireStaff("/admin");
  const sp = await searchParams;
  const filter = (typeof sp.ver === "string" && sp.ver in FILTERS ? sp.ver : "todas") as keyof typeof FILTERS;
  const status = typeof sp.estado === "string" && (STATUSES as string[]).includes(sp.estado) ? (sp.estado as RequestStatus) : null;

  const where: SQL[] = [];
  if (filter === "mias") where.push(eq(serviceRequests.assignedTo, staff.id));
  if (filter === "sin_asignar") where.push(isNull(serviceRequests.assignedTo));
  if (status) where.push(eq(serviceRequests.status, status));

  const rows = await db
    .select({ r: serviceRequests, serviceName: services.name, category: serviceCategories.name, assignee: user.name })
    .from(serviceRequests)
    .innerJoin(services, eq(serviceRequests.serviceId, services.id))
    .innerJoin(serviceCategories, eq(services.categoryId, serviceCategories.id))
    .leftJoin(user, eq(serviceRequests.assignedTo, user.id))
    .where(where.length ? and(...where) : undefined)
    .orderBy(desc(serviceRequests.createdAt))
    .limit(200);

  const href = (ver: string, estado: string | null) => {
    const q = new URLSearchParams();
    if (ver !== "todas") q.set("ver", ver);
    if (estado) q.set("estado", estado);
    const s = q.toString();
    return s ? `/admin?${s}` : "/admin";
  };
  const chip = (active: boolean) =>
    `rounded-full px-3 py-1 text-sm ring-1 ${active ? "bg-ink text-white ring-ink" : "ring-line hover:bg-paper"}`;

  return (
    <>
      <nav className="mt-5 flex flex-wrap gap-2" aria-label="Filtrar">
        {(Object.keys(FILTERS) as (keyof typeof FILTERS)[]).map((f) => (
          <Link key={f} href={href(f, status)} className={chip(f === filter)}>{FILTERS[f]}</Link>
        ))}
        <span className="mx-1 w-px bg-line" />
        <Link href={href(filter, null)} className={chip(!status)}>Cualquier estado</Link>
        {STATUSES.map((s) => (
          <Link key={s} href={href(filter, s)} className={chip(status === s)}>{STATUS_LABELS[s]}</Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-line p-10 text-center text-ink-soft">No hay solicitudes con ese filtro.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-paper text-xs text-ink-soft">
              <tr>
                <th className="px-4 py-2.5">Referencia</th>
                <th className="px-4">Servicio</th>
                <th className="px-4">Cliente</th>
                <th className="px-4">A cargo</th>
                <th className="px-4">Estado</th>
                <th className="px-4 text-right">Monto</th>
                <th className="px-4">Recibida</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map(({ r, serviceName, category, assignee }) => (
                <tr key={r.id} className="hover:bg-paper/60">
                  <td className="px-4 py-3">
                    <Link href={`/admin/solicitudes/${r.reference}`} className="font-mono font-semibold text-brand hover:underline">{r.reference}</Link>
                  </td>
                  <td className="px-4">{serviceName}<span className="block text-xs text-ink-soft">{category}</span></td>
                  <td className="px-4">{r.companyName ?? r.contactName}</td>
                  <td className="px-4">{assignee ?? <span className="text-ink-soft">Sin asignar</span>}</td>
                  <td className="px-4"><StatusPill status={r.status} /></td>
                  <td className="whitespace-nowrap px-4 text-right tabular-nums">
                    {r.quoteSnapshot.status === "priced" ? formatMoney(r.quoteSnapshot.total, r.quoteSnapshot.currency) : "A cotizar"}
                  </td>
                  <td className="whitespace-nowrap px-4 text-xs text-ink-soft">
                    {r.createdAt.toLocaleString("es-GT", { timeZone: "America/Guatemala", dateStyle: "short", timeStyle: "short" })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
