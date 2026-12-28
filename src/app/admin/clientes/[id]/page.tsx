import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { asc, desc, eq, ne } from "drizzle-orm";
import { clientContacts, clients, db, serviceRequests, services, user } from "@/db";
import { ActionForm } from "@/components/action-form";
import { StatusPill } from "@/components/status-pill";
import { formatMoney } from "@/lib/quote/engine";
import { onlinePayments } from "@/lib/payments";
import { requireStaff } from "@/lib/staff";
import { addContact, mergeClient, removeContact, saveClient } from "./actions";
import { changeSubscription, registerPlanTransfer } from "@/app/admin/suscripciones/actions";
import { STATUS_STYLE, SubscriptionUsage } from "@/components/subscription-usage";
import { getCreditHistory, getOpenSubscriptionForClient, SUBSCRIPTION_STATUS_LABELS } from "@/lib/subscriptions/data";

export const metadata: Metadata = { title: "Panel · Cliente", robots: { index: false } };
const box = "rounded-2xl border border-line p-5";
const field = "mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-brand";

export default function Page(props: PageProps<"/admin/clientes/[id]">) {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-5 py-8">
      <Link href="/admin/clientes" className="text-sm text-ink-soft hover:text-ink">← Clientes</Link>
      <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
        <Detail {...props} />
      </Suspense>
    </div>
  );
}

async function Detail({ params }: PageProps<"/admin/clientes/[id]">) {
  const { id } = await params;
  const staff = await requireStaff(`/admin/clientes/${id}`, { adminOnly: true });
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [c] = await db.select().from(clients).where(eq(clients.id, id)).limit(1);
  if (!c) notFound();

  const [contacts, requests, others, subView] = await Promise.all([
    db.select().from(clientContacts).where(eq(clientContacts.clientId, id)).orderBy(asc(clientContacts.createdAt)),
    db
      .select({ r: serviceRequests, serviceName: services.name, assignee: user.name })
      .from(serviceRequests)
      .innerJoin(services, eq(serviceRequests.serviceId, services.id))
      .leftJoin(user, eq(serviceRequests.assignedTo, user.id))
      .where(eq(serviceRequests.clientId, id))
      .orderBy(desc(serviceRequests.createdAt)),
    staff.role === "admin"
      ? db.select({ id: clients.id, name: clients.name, kind: clients.kind }).from(clients).where(ne(clients.id, id)).orderBy(asc(clients.name)).limit(500)
      : Promise.resolve([]),
    getOpenSubscriptionForClient(id),
  ]);
  const history = subView ? await getCreditHistory(subView.sub.id) : [];
  const OPS = { solicitada: ["activar", "cancelar"], activa: ["pausar", "cancelar"], pausada: ["reanudar", "cancelar"], cancelada: [] } as const;
  const OP_LABELS = { activar: "Activar sin registrar pago", pausar: "Pausar", reanudar: "Reanudar", cancelar: "Cancelar" } as const;
  const billed = requests
    .filter(({ r }) => ["aceptada", "en_proceso", "completada"].includes(r.status) && r.quoteSnapshot.status === "priced")
    .reduce((s, { r }) => s + r.quoteSnapshot.total, 0);

  return (
    <>
      <div className="mt-3 flex flex-wrap items-baseline gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{c.name}</h1>
        <span className="text-sm text-ink-soft">{c.kind === "empresa" ? "Empresa" : "Persona"}{c.taxId && ` · NIT ${c.taxId}`}</span>
      </div>
      <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm">
        <div><dt className="text-ink-soft">Asuntos</dt><dd className="text-lg font-semibold tabular-nums">{requests.length}</dd></div>
        <div><dt className="text-ink-soft">Abiertos</dt><dd className="text-lg font-semibold tabular-nums">{requests.filter(({ r }) => !["completada", "rechazada", "cancelada"].includes(r.status)).length}</dd></div>
        <div><dt className="text-ink-soft">Aceptado (cotizaciones con precio)</dt><dd className="text-lg font-semibold tabular-nums">{formatMoney(billed, "GTQ")}</dd></div>
        <div><dt className="text-ink-soft">Cliente desde</dt><dd className="text-lg font-semibold">{c.createdAt.toLocaleDateString("es-GT", { timeZone: "America/Guatemala", dateStyle: "medium" })}</dd></div>
      </dl>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-6">
          <section className={box}>
            <h2 className="font-semibold">Asuntos</h2>
            {requests.length === 0 ? (
              <p className="mt-2 text-sm text-ink-soft">Sin solicitudes.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line text-sm">
                {requests.map(({ r, serviceName, assignee }) => (
                  <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
                    <Link href={`/admin/solicitudes/${r.reference}`} className="whitespace-nowrap font-mono font-semibold text-brand hover:underline">{r.reference}</Link>
                    <span>{serviceName}</span>
                    <StatusPill status={r.status} />
                    <span className="ml-auto text-xs text-ink-soft">
                      {assignee ?? "Sin asignar"} · {r.createdAt.toLocaleDateString("es-GT", { timeZone: "America/Guatemala", dateStyle: "medium" })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={box}>
            <h2 className="font-semibold">Contactos</h2>
            <ul className="mt-3 divide-y divide-line text-sm">
              {contacts.map((k) => (
                <li key={k.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div>
                    <p className="font-medium">{k.name}{k.position && <span className="font-normal text-ink-soft"> · {k.position}</span>}</p>
                    <p className="text-ink-soft"><a className="text-brand" href={`mailto:${k.email}`}>{k.email}</a>{k.phone && ` · ${k.phone}`}</p>
                  </div>
                  <form action={removeContact}>
                    <input type="hidden" name="id" value={k.id} />
                    <button className="text-xs text-ink-soft hover:text-red-700">Quitar</button>
                  </form>
                </li>
              ))}
            </ul>
            <ActionForm action={addContact} submitLabel="Agregar contacto" className="mt-4 grid gap-3 border-t border-line pt-4 text-sm sm:grid-cols-2">
              <input type="hidden" name="clientId" value={c.id} />
              <label>Nombre<input name="name" required className={field} /></label>
              <label>Correo<input name="email" type="email" required className={field} /></label>
              <label>Teléfono<input name="phone" className={field} /></label>
              <label>Cargo<input name="position" className={field} placeholder="Gerente, contador…" /></label>
            </ActionForm>
          </section>
        </div>

        <aside className="min-w-0 space-y-6">
          <section className={box} id="suscripcion">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold">Suscripción</h2>
              {subView && <span className={`rounded-full px-2 py-0.5 text-xs ring-1 ${STATUS_STYLE[subView.sub.status]}`}>{SUBSCRIPTION_STATUS_LABELS[subView.sub.status]}</span>}
            </div>
            {!subView ? (
              <p className="mt-2 text-sm text-ink-soft">Sin plan. El cliente puede pedir uno desde la página de planes.</p>
            ) : (
              <>
                <div className="mt-3"><SubscriptionUsage v={subView} /></div>
                {subView.sub.status === "solicitada" && (
                  <p className="mt-3 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-900">
                    Pedido por {subView.sub.contactName} ({subView.sub.contactEmail}). Cuando llegue su pago, regístralo y el plan se activa.
                  </p>
                )}
                {history.length > 0 && (
                  <ul className="mt-3 space-y-1 border-t border-line pt-3 text-xs">
                    {history.slice(0, 8).map((h) => (
                      <li key={h.reference}>
                        <Link className="whitespace-nowrap font-mono text-brand" href={`/admin/solicitudes/${h.reference}`}>{h.reference}</Link> · {h.allowanceName}
                      </li>
                    ))}
                  </ul>
                )}
                {staff.role === "admin" && !onlinePayments() && subView.sub.status !== "cancelada" && (
                  <ActionForm action={registerPlanTransfer} submitLabel="Registrar pago recibido" className="mt-4 space-y-2 border-t border-line pt-3 text-sm">
                    <input type="hidden" name="id" value={subView.sub.id} />
                    <select name="period" aria-label="Qué pagó" className={field} defaultValue="mes">
                      <option value="mes">Un mes</option>
                      <option value="año">Un año (10 mensualidades)</option>
                    </select>
                    <input name="receipt" maxLength={60} placeholder="Número de boleta o transferencia" className={field} />
                    <p className="text-xs text-ink-soft">{subView.sub.status === "solicitada" ? "Al registrar el primer pago, el plan se activa." : "Registra aquí cada mensualidad que llegue."}</p>
                  </ActionForm>
                )}
                {staff.role === "admin" && OPS[subView.sub.status].length > 0 && (
                  <ActionForm action={changeSubscription} submitLabel="Aplicar" className="mt-4 space-y-2 border-t border-line pt-3 text-sm">
                    <input type="hidden" name="id" value={subView.sub.id} />
                    <select name="op" className={field} defaultValue={OPS[subView.sub.status][0]}>
                      {OPS[subView.sub.status].map((op) => <option key={op} value={op}>{OP_LABELS[op]}</option>)}
                    </select>
                    <input name="notes" placeholder="Nota (p. ej. forma de pago acordada)" className={field} />
                  </ActionForm>
                )}
              </>
            )}
          </section>

          <section className={box}>
            <h2 className="font-semibold">Datos del cliente</h2>
            <ActionForm action={saveClient} submitLabel="Guardar" className="mt-3 space-y-3 text-sm">
              <input type="hidden" name="id" value={c.id} />
              <label className="block">Tipo
                <select name="kind" defaultValue={c.kind} className={field}>
                  <option value="empresa">Empresa</option>
                  <option value="persona">Persona</option>
                </select>
              </label>
              <label className="block">Nombre o razón social<input name="name" defaultValue={c.name} required className={field} /></label>
              <label className="block">NIT<input name="taxId" defaultValue={c.taxId ?? ""} className={field} /></label>
              <label className="block">Correo principal<input name="email" type="email" defaultValue={c.email ?? ""} className={field} /></label>
              <label className="block">Teléfono<input name="phone" defaultValue={c.phone ?? ""} className={field} /></label>
              <label className="block">Notas internas<textarea name="notes" rows={5} defaultValue={c.notes} className={field} /></label>
            </ActionForm>
          </section>

          {staff.role === "admin" && others.length > 0 && (
            <section className={box}>
              <h2 className="font-semibold">Unir con otro cliente</h2>
              <p className="mt-1 text-xs text-ink-soft">Si este cliente está duplicado, sus asuntos y contactos pasan al cliente elegido y este se elimina.</p>
              <ActionForm action={mergeClient} submitLabel="Unir clientes" className="mt-3 text-sm" buttonClassName="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50">
                <input type="hidden" name="id" value={c.id} />
                <select name="targetId" defaultValue="" className={field} required>
                  <option value="" disabled>Elige el cliente que se conserva</option>
                  {others.map((o) => <option key={o.id} value={o.id}>{o.name} ({o.kind})</option>)}
                </select>
              </ActionForm>
            </section>
          )}
        </aside>
      </div>
    </>
  );
}
