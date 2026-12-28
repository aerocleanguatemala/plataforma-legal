import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { formatMoney } from "@/lib/quote/engine";
import { getMetrics } from "@/lib/metrics";
import { STATUS_LABELS, STATUSES } from "@/lib/requests/status";
import { requireStaff } from "@/lib/staff";

export const metadata: Metadata = { title: "Panel · Métricas", robots: { index: false } };
const PERIODS = { "30": "30 días", "90": "90 días", "365": "12 meses" } as const;

export default function Page(props: PageProps<"/admin/metricas">) {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-5 py-8">
      <Suspense fallback={<p className="text-ink-soft">Cargando…</p>}>
        <Dashboard {...props} />
      </Suspense>
    </div>
  );
}

function Bar({ label, value, max, note }: { label: string; value: number; max: number; note?: string }) {
  return (
    <li className="grid grid-cols-[minmax(0,13rem)_minmax(0,1fr)_2.5rem] items-center gap-3 text-sm">
      <span className="min-w-0">
        <span className="block truncate" title={label}>{label}</span>
        {note && <span className="block text-xs text-ink-soft">{note}</span>}
      </span>
      <span className="h-2.5 rounded-full bg-paper">
        {value > 0 && <span className="block h-full rounded-full bg-brand" style={{ width: `${Math.max(2, (value / max) * 100)}%` }} />}
      </span>
      <span className="text-right tabular-nums">{value}</span>
    </li>
  );
}

async function Dashboard({ searchParams }: PageProps<"/admin/metricas">) {
  await requireStaff("/admin/metricas", { adminOnly: true });
  const raw = (await searchParams).dias;
  const key = (typeof raw === "string" && raw in PERIODS ? raw : "30") as keyof typeof PERIODS;
  const m = await getMetrics(Number(key));
  const s = m.summary;
  const decided = s.won + s.lost;
  const change = s.prev ? Math.round(((s.n - s.prev) / s.prev) * 100) : null;
  const statusMax = Math.max(1, ...m.byStatus.map((x) => x.n));
  const catMax = Math.max(1, ...m.byCategory.map((x) => x.n));
  const svcMax = Math.max(1, ...m.topServices.map((x) => x.n));
  const weekMax = Math.max(1, ...m.weekly.map((x) => x.n));
  const hours = m.response.median_h;

  const kpis = [
    { label: "Solicitudes", value: String(s.n), note: change === null ? "sin periodo anterior" : `${change >= 0 ? "+" : ""}${change}% vs. periodo anterior` },
    { label: "Tasa de aceptación", value: decided ? `${Math.round((s.won / decided) * 100)}%` : "—", note: `${s.won} aceptadas de ${decided} decididas` },
    { label: "Primera respuesta (mediana)", value: formatDuration(hours), note: `${m.response.n} solicitudes con respuesta` },
    { label: "Aceptado en el periodo", value: formatMoney(s.won_value, "GTQ"), note: "solo cotizaciones con precio" },
    { label: "En cartera", value: formatMoney(s.pipeline, "GTQ"), note: "abiertas con precio, todo el tiempo" },
  ];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Métricas</h1>
          <p className="mt-1 text-sm text-ink-soft">Mientras los precios sean de ejemplo, los montos son solo de referencia.</p>
        </div>
        <nav className="flex gap-2">
          {(Object.keys(PERIODS) as (keyof typeof PERIODS)[]).map((p) => (
            <Link key={p} href={p === "30" ? "/admin/metricas" : `/admin/metricas?dias=${p}`}
              className={`rounded-full px-3 py-1 text-sm ring-1 ${p === key ? "bg-ink text-white ring-ink" : "ring-line hover:bg-paper"}`}>
              {PERIODS[p]}
            </Link>
          ))}
        </nav>
      </div>

      <dl className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-3">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-2xl border border-line p-4">
            <dt className="text-sm text-ink-soft">{k.label}</dt>
            <dd className="mt-1 whitespace-nowrap text-2xl font-semibold tabular-nums">{k.value}</dd>
            <dd className="mt-1 text-xs text-ink-soft">{k.note}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-6 grid gap-3 sm:grid-cols-3">
        <Link href="/admin/suscripciones?estado=activa" className="rounded-2xl border border-line p-4">
          <span className="text-sm text-ink-soft">Suscripciones activas</span>
          <span className="mt-1 block text-2xl font-semibold tabular-nums">{m.subs.active}</span>
          <span className="text-xs text-ink-soft">
            {formatMoney(m.subs.mrr, "GTQ")} al mes sin IVA{m.subs.unpriced ? ` · ${m.subs.unpriced} con precio por confirmar` : ""}
          </span>
        </Link>
        <Link href="/admin/suscripciones?estado=solicitada" className={`rounded-2xl p-4 ring-1 ${m.subs.requested ? "bg-amber-50 ring-amber-200" : "bg-paper ring-line"}`}>
          <span className="text-2xl font-semibold tabular-nums">{m.subs.requested}</span> <span className="text-sm">planes pedidos por activar</span>
        </Link>
      </section>

      <section className="mt-3 grid gap-3 sm:grid-cols-3">
        {[
          { n: m.pending.unassigned, t: "abiertas sin abogado asignado", href: "/admin?ver=sin_asignar" },
          { n: m.pending.stale, t: "recibidas hace más de 48 h sin respuesta", href: "/admin?estado=nueva" },
          { n: m.pending.conflicts, t: "litigios sin revisión de conflictos", href: "/admin" },
          { n: m.agenda.overdue, t: "plazos o audiencias vencidos sin marcar cumplidos", href: "/admin/agenda" },
          { n: m.agenda.week, t: "fechas en los próximos 7 días", href: "/admin/agenda" },
        ].map((p) => (
          <Link key={p.t} href={p.href} className={`rounded-2xl p-4 ring-1 ${p.n ? "bg-amber-50 ring-amber-200" : "bg-paper ring-line"}`}>
            <span className="text-2xl font-semibold tabular-nums">{p.n}</span> <span className="text-sm">{p.t}</span>
          </Link>
        ))}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line p-5">
          <h2 className="font-semibold">Solicitudes por semana</h2>
          <div className="mt-4 flex h-40 items-end gap-1.5">
            {m.weekly.map((w) => (
              <div key={w.week} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                <span className="text-xs tabular-nums text-ink-soft">{w.n || ""}</span>
                <span className="w-full rounded-t bg-brand" style={{ height: `${(w.n / weekMax) * 100}%`, minHeight: w.n ? 4 : 1 }} />
              </div>
            ))}
          </div>
          <p className="mt-2 flex justify-between text-xs text-ink-soft">
            <span>{new Date(m.weekly[0].week + "T12:00").toLocaleDateString("es-GT", { day: "numeric", month: "short" })}</span>
            <span>esta semana</span>
          </p>
        </section>

        <section className="rounded-2xl border border-line p-5">
          <h2 className="font-semibold">Por estado</h2>
          <ul className="mt-4 space-y-2.5">
            {STATUSES.map((st) => (
              <Bar key={st} label={STATUS_LABELS[st]} value={m.byStatus.find((x) => x.status === st)?.n ?? 0} max={statusMax} />
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-line p-5">
          <h2 className="font-semibold">Por rubro</h2>
          {m.byCategory.length === 0 ? <p className="mt-3 text-sm text-ink-soft">Sin solicitudes en el periodo.</p> : (
            <ul className="mt-4 space-y-2.5">
              {m.byCategory.map((c) => <Bar key={c.name} label={c.name} value={c.n} max={catMax} note={`${c.won} aceptadas`} />)}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-line p-5">
          <h2 className="font-semibold">Servicios más solicitados</h2>
          {m.topServices.length === 0 ? <p className="mt-3 text-sm text-ink-soft">Sin solicitudes en el periodo.</p> : (
            <ul className="mt-4 space-y-2.5">
              {m.topServices.map((x) => <Bar key={x.name} label={x.name} value={x.n} max={svcMax} />)}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

/** Duración legible: minutos si es menos de 1 hora, horas si es menos de 1 día, días si no. */
function formatDuration(hours: number | null) {
  if (hours === null) return "—";
  if (hours < 1) return `${Math.max(1, Math.round(hours * 60))} min`;
  if (hours < 24) return `${Math.round(hours)} h`;
  return `${(hours / 24).toFixed(1)} días`;
}
