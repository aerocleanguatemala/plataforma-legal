import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { count, desc, eq, ilike, max, or, sql } from "drizzle-orm";
import { clientContacts, clients, db, serviceRequests } from "@/db";
import { requireStaff } from "@/lib/staff";

export const metadata: Metadata = { title: "Panel · Clientes", robots: { index: false } };

export default function Page(props: PageProps<"/admin/clientes">) {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-5 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Clientes</h1>
      <p className="mt-1 text-sm text-ink-soft">Se crean solos con cada solicitud: por empresa o, si no hay empresa, por el correo de la persona.</p>
      <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
        <List {...props} />
      </Suspense>
    </div>
  );
}

async function List({ searchParams }: PageProps<"/admin/clientes">) {
  await requireStaff("/admin/clientes", { adminOnly: true });
  const raw = (await searchParams).q;
  const q = typeof raw === "string" ? raw.trim().slice(0, 100) : "";
  const like = `%${q.replace(/[%_\\]/g, (c) => `\\${c}`)}%`;

  const matching = q
    ? db
        .selectDistinct({ id: clients.id })
        .from(clients)
        .leftJoin(clientContacts, eq(clientContacts.clientId, clients.id))
        .where(or(ilike(clients.name, like), ilike(clients.taxId, like), ilike(clientContacts.email, like), ilike(clientContacts.name, like)))
    : null;

  const rows = await db
    .select({
      c: clients,
      requests: count(serviceRequests.id),
      last: max(serviceRequests.createdAt),
      open: sql<number>`count(*) filter (where ${serviceRequests.status} in ('nueva','en_revision','cotizada','aceptada','en_proceso'))`.mapWith(Number),
    })
    .from(clients)
    .leftJoin(serviceRequests, eq(serviceRequests.clientId, clients.id))
    .where(matching ? sql`${clients.id} in ${matching}` : undefined)
    .groupBy(clients.id)
    .orderBy(desc(max(serviceRequests.createdAt)), desc(clients.createdAt))
    .limit(300);

  return (
    <>
      <form className="mt-6 flex max-w-xl gap-2">
        <input name="q" defaultValue={q} placeholder="Buscar por nombre, NIT, contacto o correo" className="min-w-0 flex-1 rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-brand" />
        <button className="rounded-lg bg-ink px-4 py-2 text-sm text-white">Buscar</button>
      </form>
      {rows.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-line p-10 text-center text-ink-soft">
          {q ? "Ningún cliente coincide con la búsqueda." : "Aún no hay clientes."}
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-paper text-xs text-ink-soft">
              <tr>
                <th className="px-4 py-2.5">Cliente</th>
                <th className="px-4">Tipo</th>
                <th className="px-4">NIT</th>
                <th className="px-4 text-right">Asuntos</th>
                <th className="px-4 text-right">Abiertos</th>
                <th className="px-4">Última solicitud</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map(({ c, requests, open, last }) => (
                <tr key={c.id} className="hover:bg-paper/60">
                  <td className="px-4 py-3"><Link href={`/admin/clientes/${c.id}`} className="font-medium text-brand hover:underline">{c.name}</Link></td>
                  <td className="px-4">{c.kind === "empresa" ? "Empresa" : "Persona"}</td>
                  <td className="px-4">{c.taxId ?? <span className="text-ink-soft">—</span>}</td>
                  <td className="px-4 text-right tabular-nums">{requests}</td>
                  <td className="px-4 text-right tabular-nums">{open}</td>
                  <td className="whitespace-nowrap px-4 text-xs text-ink-soft">
                    {last ? new Date(last).toLocaleDateString("es-GT", { timeZone: "America/Guatemala", dateStyle: "medium" }) : "—"}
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
