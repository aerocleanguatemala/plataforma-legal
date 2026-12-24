import "server-only";
import { and, asc, desc, eq, inArray, ne } from "drizzle-orm";
import {
  caseDeadlines,
  caseFiles,
  clients,
  conflictChecks,
  db,
  documents,
  requestEvents,
  requestNotes,
  serviceCategories,
  serviceRequests,
  services,
  user,
} from "@/db";
import { splitNames, type KnownParty, type PartyRole } from "@/lib/conflicts";
import { STAFF_ROLES } from "@/lib/staff";

import { isLitigationCategory } from "@/db/data/rubros";

export async function getStaffList() {
  return db
    .select({ id: user.id, name: user.name, email: user.email, role: user.role, twoFactorEnabled: user.twoFactorEnabled })
    .from(user)
    .where(inArray(user.role, [...STAFF_ROLES]))
    .orderBy(user.name);
}

export async function getRequestForStaff(reference: string) {
  const [row] = await db
    .select({
      r: serviceRequests,
      serviceName: services.name,
      serviceSlug: services.slug,
      pricing: services.pricing,
      categorySlug: serviceCategories.slug,
      categoryName: serviceCategories.name,
      clientName: clients.name,
    })
    .from(serviceRequests)
    .innerJoin(services, eq(serviceRequests.serviceId, services.id))
    .innerJoin(serviceCategories, eq(services.categoryId, serviceCategories.id))
    .leftJoin(clients, eq(serviceRequests.clientId, clients.id))
    .where(eq(serviceRequests.reference, reference))
    .limit(1);
  if (!row) return null;
  const id = row.r.id;
  const [events, notes, docs, checks, caseFile, deadlines] = await Promise.all([
    db.select().from(requestEvents).where(eq(requestEvents.requestId, id)).orderBy(desc(requestEvents.createdAt)),
    db.select().from(requestNotes).where(eq(requestNotes.requestId, id)).orderBy(desc(requestNotes.createdAt)),
    db.select().from(documents).where(eq(documents.requestId, id)).orderBy(desc(documents.createdAt)),
    db.select().from(conflictChecks).where(eq(conflictChecks.requestId, id)).orderBy(desc(conflictChecks.createdAt)),
    db.select().from(caseFiles).where(eq(caseFiles.requestId, id)).limit(1).then((x) => x[0] ?? null),
    db.select().from(caseDeadlines).where(eq(caseDeadlines.requestId, id)).orderBy(asc(caseDeadlines.dueAt)),
  ]);
  return { ...row, isLitigation: isLitigationCategory(row.categorySlug), events, notes, docs, checks, caseFile, deadlines };
}

/** Nombres a revisar en una solicitud: el cliente (persona y empresa) y las contrapartes declaradas. */
export function termsFor(r: typeof serviceRequests.$inferSelect, extra = ""): { name: string; role: PartyRole }[] {
  const terms: { name: string; role: PartyRole }[] = [{ name: r.contactName, role: "cliente" }];
  if (r.companyName) terms.push({ name: r.companyName, role: "cliente" });
  const contraparte = typeof r.answers.contraparte === "string" ? r.answers.contraparte : "";
  for (const n of splitNames(contraparte)) terms.push({ name: n, role: "contraparte" });
  for (const n of splitNames(extra)) terms.push({ name: n, role: "contraparte" });
  return terms;
}

/**
 * Partes conocidas en las demás solicitudes. Para el volumen actual se carga todo en memoria;
 * con miles de asuntos convendrá un índice de partes con búsqueda por trigramas en la base.
 */
export async function knownPartiesExcept(requestId: string): Promise<KnownParty[]> {
  const rows = await db
    .select({
      id: serviceRequests.id,
      reference: serviceRequests.reference,
      status: serviceRequests.status,
      contactName: serviceRequests.contactName,
      companyName: serviceRequests.companyName,
      answers: serviceRequests.answers,
      serviceName: services.name,
    })
    .from(serviceRequests)
    .innerJoin(services, eq(serviceRequests.serviceId, services.id))
    .where(and(ne(serviceRequests.id, requestId)));
  const out: KnownParty[] = [];
  for (const r of rows) {
    const base = { requestId: r.id, reference: r.reference, serviceName: r.serviceName, status: r.status };
    out.push({ ...base, role: "cliente", name: r.contactName });
    if (r.companyName) out.push({ ...base, role: "cliente", name: r.companyName });
    const c = typeof r.answers.contraparte === "string" ? r.answers.contraparte : "";
    for (const n of splitNames(c)) out.push({ ...base, role: "contraparte", name: n });
  }
  return out;
}
