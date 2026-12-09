import type { Metadata } from "next";
import { Suspense } from "react";
import { headers } from "next/headers";
import { desc, eq, inArray } from "drizzle-orm";
import { db, documents, serviceRequests, services } from "@/db";
import { checkAdminAuth } from "@/lib/admin-auth";
import { formatMoney } from "@/lib/quote/engine";
import { STATUS_LABELS, STATUSES } from "@/lib/requests/status";
import { changeStatus } from "./actions";

export const metadata: Metadata = { title: "Panel · Solicitudes", robots: { index: false } };

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Solicitudes</h1>
      <p className="mt-1 text-sm text-ink-soft">Panel interno. Las más recientes primero.</p>
      <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
        <RequestList />
      </Suspense>
    </div>
  );
}

async function RequestList() {
  // Defensa en profundidad: además del proxy, se valida el acceso al renderizar.
  if (!checkAdminAuth((await headers()).get("authorization"))) {
    return <p className="mt-8 text-red-700">No autorizado.</p>;
  }

  const rows = await db
    .select({ r: serviceRequests, serviceName: services.name, pricing: services.pricing })
    .from(serviceRequests)
    .innerJoin(services, eq(serviceRequests.serviceId, services.id))
    .orderBy(desc(serviceRequests.createdAt))
    .limit(200);

  const docs = rows.length
    ? await db.select().from(documents).where(inArray(documents.requestId, rows.map((r) => r.r.id)))
    : [];

  if (rows.length === 0) {
    return <p className="mt-8 rounded-2xl border border-dashed border-line p-10 text-center text-ink-soft">Aún no hay solicitudes.</p>;
  }

  return (
    <ul className="mt-8 space-y-3">
      {rows.map(({ r, serviceName, pricing }) => {
        const labels = Object.fromEntries(pricing.questions.map((q) => [q.key, q]));
        return (
          <li key={r.id} className="rounded-2xl border border-line">
            <details>
              <summary className="flex cursor-pointer flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 text-sm">
                <span className="font-mono font-semibold">{r.reference}</span>
                <span className="font-medium">{serviceName}</span>
                <span className="text-ink-soft">{r.companyName ?? r.contactName}</span>
                <span className="ml-auto tabular-nums">
                  {r.quoteSnapshot.status === "priced"
                    ? formatMoney(r.quoteSnapshot.total, r.quoteSnapshot.currency)
                    : "Personalizada"}
                  {!r.priceShownToClient && <span className="ml-1 text-xs text-amber-700">(por confirmar)</span>}
                </span>
                <span className="rounded-full bg-paper px-2.5 py-0.5 text-xs ring-1 ring-line">{STATUS_LABELS[r.status]}</span>
                <span className="text-xs text-ink-soft">
                  {r.createdAt.toLocaleString("es-GT", { timeZone: "America/Guatemala", dateStyle: "short", timeStyle: "short" })}
                </span>
              </summary>
              <div className="grid gap-6 border-t border-line px-5 py-5 text-sm md:grid-cols-3">
                <div>
                  <h3 className="font-semibold">Contacto</h3>
                  <p className="mt-2">{r.contactName}</p>
                  <p><a className="text-brand" href={`mailto:${r.contactEmail}`}>{r.contactEmail}</a></p>
                  <p>{r.contactPhone}</p>
                  {r.message && <p className="mt-2 whitespace-pre-wrap text-ink-soft">{r.message}</p>}
                  <p className="mt-2 text-xs text-ink-soft">{r.userId ? "Con cuenta en el portal" : "Sin cuenta"}</p>
                  {docs.some((d) => d.requestId === r.id) && (
                    <>
                      <h3 className="mt-4 font-semibold">Documentos</h3>
                      <ul className="mt-1 space-y-1">
                        {docs.filter((d) => d.requestId === r.id).map((d) => (
                          <li key={d.id}>
                            <a className="text-brand hover:underline" href={`/admin/documentos/${d.id}`}>{d.fileName}</a>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold">Respuestas</h3>
                  <dl className="mt-2 space-y-1.5">
                    {Object.entries(r.answers).map(([k, v]) => {
                      const q = labels[k];
                      const shown =
                        q?.type === "select"
                          ? (q.options.find((o) => o.value === v)?.label ?? String(v))
                          : typeof v === "boolean"
                            ? v ? "Sí" : "No"
                            : String(v);
                      return (
                        <div key={k}>
                          <dt className="text-ink-soft">{q?.label ?? k}</dt>
                          <dd className="whitespace-pre-wrap">{shown}</dd>
                        </div>
                      );
                    })}
                  </dl>
                </div>
                <div>
                  <h3 className="font-semibold">Estado</h3>
                  <form action={changeStatus} className="mt-2 flex gap-2">
                    <input type="hidden" name="id" value={r.id} />
                    <select name="status" defaultValue={r.status} className="rounded-lg border border-line px-2 py-1.5">
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                      ))}
                    </select>
                    <button className="rounded-lg bg-ink px-3 py-1.5 text-white">Guardar</button>
                  </form>
                  {r.quoteSnapshot.customReasons.length > 0 && (
                    <p className="mt-4 text-ink-soft">Motivo de cotización personalizada: {r.quoteSnapshot.customReasons.join("; ")}</p>
                  )}
                </div>
              </div>
            </details>
          </li>
        );
      })}
    </ul>
  );
}
