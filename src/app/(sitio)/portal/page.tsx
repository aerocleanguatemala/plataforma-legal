import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { desc, eq } from "drizzle-orm";
import { db, serviceRequests, services } from "@/db";
import { requireUser } from "@/lib/session";
import { formatMoney } from "@/lib/quote/engine";
import { StatusPill } from "@/components/status-pill";

export const metadata: Metadata = { title: "Mi portal", robots: { index: false } };

export default function Page() {
  return (
    <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
      <Portal />
    </Suspense>
  );
}

async function Portal() {
  const user = await requireUser("/portal");
  const rows = await db
    .select({ r: serviceRequests, serviceName: services.name })
    .from(serviceRequests)
    .innerJoin(services, eq(serviceRequests.serviceId, services.id))
    .where(eq(serviceRequests.userId, user.id))
    .orderBy(desc(serviceRequests.createdAt));

  const active = rows.filter(({ r }) => !["completada", "rechazada", "cancelada"].includes(r.status));

  return (
    <>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">Hola, {user.name.split(" ")[0]}</h1>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Stat label="Solicitudes activas" value={active.length} />
        <Stat label="Total de solicitudes" value={rows.length} />
        <Link href="/#necesito" className="flex items-center justify-center rounded-2xl bg-ink p-5 font-medium text-white hover:bg-black">
          + Nueva solicitud
        </Link>
      </div>

      <h2 className="mt-10 font-semibold">Mis solicitudes</h2>
      {rows.length === 0 ? (
        <div className="mt-3 rounded-2xl border border-dashed border-line p-10 text-center text-ink-soft">
          Aún no tienes solicitudes. <Link href="/#necesito" className="font-medium text-brand">Empieza aquí</Link>.
        </div>
      ) : (
        <ul className="mt-3 divide-y divide-line rounded-2xl border border-line">
          {rows.map(({ r, serviceName }) => (
            <li key={r.id}>
              <Link href={`/portal/solicitudes/${r.reference}`} className="flex flex-wrap items-center gap-x-6 gap-y-1 px-5 py-4 text-sm hover:bg-paper">
                <span className="font-medium">{serviceName}</span>
                <span className="whitespace-nowrap font-mono text-xs text-ink-soft">{r.reference}</span>
                <span className="ml-auto tabular-nums text-ink-soft">
                  {r.priceShownToClient && r.quoteSnapshot.status === "priced"
                    ? formatMoney(r.quoteSnapshot.total, r.quoteSnapshot.currency)
                    : "Cotización pendiente"}
                </span>
                <StatusPill status={r.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-line p-5">
      <p className="text-sm text-ink-soft">{label}</p>
      <p className="mt-1 text-3xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}
