import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { and, asc, eq } from "drizzle-orm";
import { caseDeadlines, clients, db, serviceRequests, services, user } from "@/db";
import { formatDue, KIND_LABELS } from "@/lib/cases/format";
import { BUCKET_LABELS, bucketOf, type Bucket } from "@/lib/cases/dates";
import { requireStaff } from "@/lib/staff";
import { requestScope } from "@/lib/access";

export const metadata: Metadata = { title: "Panel · Agenda", robots: { index: false } };

export default function Page(props: PageProps<"/admin/agenda">) {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-5 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Agenda</h1>
      <p className="mt-1 text-sm text-ink-soft">Audiencias, plazos y diligencias pendientes de todos los asuntos. Se agregan desde cada solicitud.</p>
      <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
        <Agenda {...props} />
      </Suspense>
    </div>
  );
}

async function Agenda({ searchParams }: PageProps<"/admin/agenda">) {
  const staff = await requireStaff("/admin/agenda");
  const sp = await searchParams;
  const mine = sp.ver === "mias";
  const rows = await db
    .select({ d: caseDeadlines, reference: serviceRequests.reference, serviceName: services.name, clientName: clients.name, contactName: serviceRequests.contactName, responsible: user.name })
    .from(caseDeadlines)
    .innerJoin(serviceRequests, eq(caseDeadlines.requestId, serviceRequests.id))
    .innerJoin(services, eq(serviceRequests.serviceId, services.id))
    .leftJoin(clients, eq(serviceRequests.clientId, clients.id))
    .leftJoin(user, eq(caseDeadlines.responsibleId, user.id))
    .where(and(eq(caseDeadlines.status, "pendiente"), mine ? eq(caseDeadlines.responsibleId, staff.id) : undefined, requestScope(staff)))
    .orderBy(asc(caseDeadlines.dueAt))
    .limit(500);
  const now = new Date();
  const groups = new Map<Bucket, typeof rows>();
  for (const r of rows) {
    const b = bucketOf(r.d.dueAt, now);
    groups.set(b, [...(groups.get(b) ?? []), r]);
  }
  const order: Bucket[] = ["vencido", "hoy", "manana", "semana", "despues"];

  return (
    <>
      <nav className="mt-6 flex gap-2 text-sm">
        <Link href="/admin/agenda" className={`rounded-full px-3 py-1 ring-1 ring-line ${!mine ? "bg-ink text-white" : "hover:bg-paper"}`}>Toda la firma</Link>
        <Link href="/admin/agenda?ver=mias" className={`rounded-full px-3 py-1 ring-1 ring-line ${mine ? "bg-ink text-white" : "hover:bg-paper"}`}>A mi cargo</Link>
      </nav>
      {rows.length === 0 && <p className="mt-6 rounded-2xl border border-dashed border-line p-10 text-center text-ink-soft">No hay pendientes.</p>}
      {order.filter((b) => groups.has(b)).map((b) => (
        <section key={b} className="mt-8" data-grupo={b}>
          <h2 className={`font-semibold ${b === "vencido" ? "text-red-700" : ""}`}>{BUCKET_LABELS[b]} <span className="text-ink-soft">({groups.get(b)!.length})</span></h2>
          <ul className="mt-2 divide-y divide-line rounded-2xl border border-line text-sm">
            {groups.get(b)!.map(({ d, reference, serviceName, clientName, contactName, responsible }) => (
              <li key={d.id} className="grid gap-1 px-4 py-3 sm:flex sm:items-center sm:gap-4">
                <span className="shrink-0 font-medium tabular-nums sm:w-48 sm:font-normal">{formatDue(d)}</span>
                <span className="min-w-0 flex-1">
                  <span className="font-medium">{KIND_LABELS[d.kind]}:</span> {d.title}
                  <span className="block text-xs text-ink-soft">{clientName ?? contactName} · {serviceName}{d.location && ` · ${d.location}`}</span>
                </span>
                <span className="text-xs text-ink-soft">{responsible ?? "Sin responsable"}</span>
                <Link href={`/admin/solicitudes/${reference}#expediente`} className="whitespace-nowrap font-mono text-xs text-brand">{reference}</Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
