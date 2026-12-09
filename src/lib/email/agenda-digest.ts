import "server-only";
import { and, asc, eq, gte, inArray, lt } from "drizzle-orm";
import { caseDeadlines, db, emailOutbox, serviceRequests, user } from "@/db";
import { STAFF_ROLES } from "@/lib/staff";
import { localDate } from "@/lib/cases/dates";
import { formatDue } from "@/lib/cases/format";
import { queueEmails } from "./send";
import { templates } from "./templates";

/**
 * Resumen diario por responsable: vencidos sin cumplir y lo de las próximas 48 horas.
 * Se manda a lo sumo una vez por día (hora de Guatemala) por persona.
 */
export async function sendAgendaDigests(now = new Date()) {
  const horizon = new Date(now.getTime() + 48 * 3600e3);
  const rows = await db
    .select({ d: caseDeadlines, reference: serviceRequests.reference, email: user.email, name: user.name })
    .from(caseDeadlines)
    .innerJoin(serviceRequests, eq(caseDeadlines.requestId, serviceRequests.id))
    .innerJoin(user, eq(caseDeadlines.responsibleId, user.id))
    .where(and(eq(caseDeadlines.status, "pendiente"), lt(caseDeadlines.dueAt, horizon), inArray(user.role, [...STAFF_ROLES])))
    .orderBy(asc(caseDeadlines.dueAt));

  const today = localDate(now);
  const startOfDay = new Date(`${today}T00:00:00-06:00`);
  const already = new Set(
    (
      await db
        .select({ to: emailOutbox.to })
        .from(emailOutbox)
        .where(and(eq(emailOutbox.kind, "agenda"), gte(emailOutbox.createdAt, startOfDay)))
    ).map((r) => r.to),
  );

  const byPerson = new Map<string, { name: string; overdue: number; upcoming: { when: string; title: string; reference: string }[] }>();
  for (const r of rows) {
    if (already.has(r.email)) continue;
    const p = byPerson.get(r.email) ?? { name: r.name, overdue: 0, upcoming: [] };
    if (r.d.dueAt < now) p.overdue++;
    else p.upcoming.push({ when: formatDue(r.d), title: r.d.title, reference: r.reference });
    byPerson.set(r.email, p);
  }
  const msgs = [...byPerson].map(([to, p]) => ({ kind: "agenda", to, ...templates.agenda(p) }));
  await queueEmails(msgs);
  return { avisos: msgs.length, yaEnviadosHoy: already.size, fechas: rows.length };
}
