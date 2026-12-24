import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { and, asc, desc, eq, inArray, isNull } from "drizzle-orm";
import { db, documents, payments, serviceRequests, services } from "@/db";
import { requireUser } from "@/lib/session";
import { formatMoney } from "@/lib/quote/engine";
import { StatusPill } from "@/components/status-pill";

export const metadata: Metadata = { title: "Mis documentos", robots: { index: false } };

export default function Page() {
  return (
    <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
      <History />
    </Suspense>
  );
}

const fmtDay = (d: Date) => d.toLocaleDateString("es-GT", { timeZone: "America/Guatemala", dateStyle: "medium" });
const PART = { total: "Pago total", anticipo: "Anticipo (50 %)", saldo: "Saldo contra entrega (50 %)" } as Record<string, string>;

/**
 * Historial del cliente con la firma: cada trámite con lo que pagó, lo que envió y lo que se le entregó.
 * Sirve como respaldo si pierde un documento: todo lo que la firma le compartió queda aquí para descargarlo.
 */
async function History() {
  const user = await requireUser("/portal/historial");
  const rows = await db
    .select({ r: serviceRequests, serviceName: services.name })
    .from(serviceRequests)
    .innerJoin(services, eq(serviceRequests.serviceId, services.id))
    .where(eq(serviceRequests.userId, user.id))
    .orderBy(desc(serviceRequests.createdAt));
  const ids = rows.map(({ r }) => r.id);
  const [docs, paid, planPaid] = await Promise.all([
    ids.length
      ? db.select().from(documents).where(and(inArray(documents.requestId, ids), eq(documents.visibleToClient, true))).orderBy(asc(documents.createdAt))
      : [],
    ids.length ? db.select().from(payments).where(and(inArray(payments.requestId, ids), eq(payments.status, "pagado"))).orderBy(asc(payments.paidAt)) : [],
    db
      .select()
      .from(payments)
      .where(and(isNull(payments.requestId), eq(payments.payerEmail, user.email), eq(payments.status, "pagado")))
      .orderBy(desc(payments.paidAt)),
  ]);
  const firmDocs = docs.filter((d) => !d.uploadedBy.startsWith("cliente:"));
  const totalPaid = [...paid, ...planPaid].reduce((a, p) => a + p.amountCents, 0);
  const currency = paid[0]?.currency ?? planPaid[0]?.currency ?? "GTQ";

  return (
    <>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">Mis documentos</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">
        Todo lo que has hecho con nosotros: qué pediste, qué pagaste y los documentos que te entregamos. Si pierdes alguno, aquí lo puedes volver a descargar.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Stat label="Trámites" value={String(rows.length)} />
        <Stat label="Documentos entregados" value={String(firmDocs.length)} />
        <Stat label="Total pagado" value={formatMoney(totalPaid, currency)} />
      </div>

      {rows.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-line p-10 text-center text-ink-soft">
          Aún no tienes trámites. <Link href="/#necesito" className="font-medium text-brand">Empieza aquí</Link>.
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          {rows.map(({ r, serviceName }) => {
            const mine = docs.filter((d) => d.requestId === r.id);
            const delivered = mine.filter((d) => !d.uploadedBy.startsWith("cliente:"));
            const sent = mine.filter((d) => d.uploadedBy.startsWith("cliente:"));
            const pays = paid.filter((p) => p.requestId === r.id);
            return (
              <li key={r.id} className="rounded-2xl border border-line p-5">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <Link href={`/portal/solicitudes/${r.reference}`} className="font-semibold hover:underline">
                    {serviceName}
                  </Link>
                  <span className="font-mono text-xs text-ink-soft">{r.reference}</span>
                  <span className="text-xs text-ink-soft">Pedido el {fmtDay(r.createdAt)}</span>
                  <span className="ml-auto">
                    <StatusPill status={r.status} />
                  </span>
                </div>
                <div className="mt-4 grid gap-4 text-sm md:grid-cols-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Lo que te entregamos</p>
                    {delivered.length === 0 ? (
                      <p className="mt-1 text-ink-soft">Todavía nada. Te avisamos por correo cuando haya un documento.</p>
                    ) : (
                      <ul className="mt-1 space-y-1">
                        {delivered.map((d) => (
                          <li key={d.id}>
                            <a href={`/portal/documentos/${d.id}`} className="font-medium text-brand hover:underline">
                              📄 {d.title ?? d.fileName}
                            </a>
                            <span className="block text-xs text-ink-soft">{fmtDay(d.createdAt)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Lo que pagaste</p>
                    {pays.length === 0 ? (
                      <p className="mt-1 text-ink-soft">{r.priceShownToClient ? "Sin pagos todavía." : "Sin pagos (cotización pendiente o cubierto por tu plan)."}</p>
                    ) : (
                      <ul className="mt-1 space-y-1">
                        {pays.map((p) => (
                          <li key={p.id} className="flex justify-between gap-2">
                            <span>
                              {PART[p.part] ?? "Pago"}
                              <span className="block text-xs text-ink-soft">
                                {p.paidAt ? fmtDay(p.paidAt) : ""}
                                {p.installments && p.installments > 1 ? ` · ${p.installments} cuotas` : ""}
                              </span>
                            </span>
                            <span className="tabular-nums">{formatMoney(p.amountCents, p.currency)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Lo que nos enviaste</p>
                    {sent.length === 0 ? (
                      <p className="mt-1 text-ink-soft">Ningún archivo.</p>
                    ) : (
                      <ul className="mt-1 space-y-1">
                        {sent.map((d) => (
                          <li key={d.id}>
                            <a href={`/portal/documentos/${d.id}`} className="text-brand hover:underline">
                              {d.fileName}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {planPaid.length > 0 && (
        <section className="mt-8">
          <h2 className="font-semibold">Pagos de tu plan</h2>
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line text-sm">
            {planPaid.map((p) => (
              <li key={p.id} className="flex justify-between gap-2 px-4 py-3">
                <span>
                  {p.description}
                  <span className="block text-xs text-ink-soft">{p.paidAt ? fmtDay(p.paidAt) : ""}</span>
                </span>
                <span className="tabular-nums">{formatMoney(p.amountCents, p.currency)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="mt-8 text-xs text-ink-soft">Todo lo que ves aquí es confidencial.</p>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line p-5">
      <p className="text-sm text-ink-soft">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}
