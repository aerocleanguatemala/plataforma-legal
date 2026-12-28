import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";

import { LITIGATION_RUBRO_SLUGS } from "@/db/data/rubros";

const LITIGATION_LIST = sql.raw(`(${LITIGATION_RUBRO_SLUGS.map((s) => `'${s}'`).join(",")})`);
const OPEN = sql.raw(`('nueva','en_revision','cotizada','aceptada','en_proceso')`);
const WON = sql.raw(`('aceptada','en_proceso','completada')`);
const LOST = sql.raw(`('rechazada','cancelada')`);
const total = sql.raw(`case when (r.quote_snapshot->>'status') = 'priced' then (r.quote_snapshot->>'total')::bigint else 0 end`);

type Row = Record<string, unknown>;
const rows = async <T extends Row>(q: ReturnType<typeof sql>) => (await db.execute(q)) as unknown as T[];

/** Métricas del panel para los últimos `days` días (y el periodo anterior para comparar). */
export async function getMetrics(days: number) {
  const since = sql`now() - make_interval(days => ${days})`;
  const prevSince = sql`now() - make_interval(days => ${days * 2})`;

  const [summary] = await rows<{
    n: number; prev: number; won: number; lost: number; won_value: number; pipeline: number;
  }>(sql`
    select
      count(*) filter (where r.created_at >= ${since})::int as n,
      count(*) filter (where r.created_at >= ${prevSince} and r.created_at < ${since})::int as prev,
      count(*) filter (where r.created_at >= ${since} and r.status in ${WON})::int as won,
      count(*) filter (where r.created_at >= ${since} and r.status in ${LOST})::int as lost,
      coalesce(sum(${total}) filter (where r.created_at >= ${since} and r.status in ${WON}), 0)::bigint as won_value,
      coalesce(sum(${total}) filter (where r.status in ('nueva','en_revision','cotizada')), 0)::bigint as pipeline
    from service_requests r`);

  const [response] = await rows<{ median_h: number | null; n: number }>(sql`
    select percentile_cont(0.5) within group (order by extract(epoch from (f.first_at - r.created_at)) / 3600) as median_h, count(*)::int as n
    from service_requests r
    join lateral (
      select min(e.created_at) as first_at from request_events e
      where e.request_id = r.id and e.type = 'estado_cambiado'
    ) f on f.first_at is not null
    where r.created_at >= ${since}`);

  const [pending] = await rows<{ unassigned: number; stale: number; conflicts: number }>(sql`
    select
      count(*) filter (where r.assigned_to is null and r.status in ${OPEN})::int as unassigned,
      count(*) filter (where r.status = 'nueva' and r.created_at < now() - interval '48 hours')::int as stale,
      count(*) filter (where c.slug in ${LITIGATION_LIST} and r.status in ('nueva','en_revision')
        and not exists (select 1 from conflict_checks k where k.request_id = r.id))::int as conflicts
    from service_requests r
    join services s on s.id = r.service_id
    join service_categories c on c.id = s.category_id`);

  const byStatus = await rows<{ status: string; n: number }>(sql`
    select r.status::text as status, count(*)::int as n from service_requests r
    where r.created_at >= ${since} group by 1`);

  const byCategory = await rows<{ name: string; n: number; won: number }>(sql`
    select c.name, count(*)::int as n, count(*) filter (where r.status in ${WON})::int as won
    from service_requests r join services s on s.id = r.service_id join service_categories c on c.id = s.category_id
    where r.created_at >= ${since} group by c.name, c.sort_order order by n desc, c.sort_order`);

  const topServices = await rows<{ name: string; n: number }>(sql`
    select s.name, count(*)::int as n from service_requests r join services s on s.id = r.service_id
    where r.created_at >= ${since} group by s.name order by n desc, s.name limit 8`);

  const weekly = await rows<{ week: string; n: number }>(sql`
    select to_char(w.week, 'YYYY-MM-DD') as week, count(r.id)::int as n
    from generate_series(date_trunc('week', now() - interval '11 weeks'), date_trunc('week', now()), interval '1 week') as w(week)
    left join service_requests r on date_trunc('week', r.created_at) = w.week
    group by w.week order by w.week`);

  const [subs] = await rows<{ active: number; requested: number; mrr: number; unpriced: number }>(sql`
    select
      count(*) filter (where s.status = 'activa')::int as active,
      count(*) filter (where s.status = 'solicitada')::int as requested,
      coalesce(sum(p.price_monthly) filter (where s.status = 'activa'), 0)::bigint as mrr,
      count(*) filter (where s.status = 'activa' and p.price_monthly is null)::int as unpriced
    from subscriptions s join subscription_plans p on p.id = s.plan_id`);

  const [agenda] = await rows<{ overdue: number; week: number }>(sql`
    select
      count(*) filter (where due_at < now())::int as overdue,
      count(*) filter (where due_at >= now() and due_at < now() + interval '7 days')::int as week
    from case_deadlines where status = 'pendiente'`);

  return {
    agenda,
    subs: { ...subs, mrr: Number(subs.mrr) },
    summary: { ...summary, won_value: Number(summary.won_value), pipeline: Number(summary.pipeline) },
    response,
    pending,
    byStatus,
    byCategory,
    topServices,
    weekly,
  };
}
