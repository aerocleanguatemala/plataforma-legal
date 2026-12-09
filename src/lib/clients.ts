/**
 * Asociación automática de solicitudes con clientes del CRM.
 * Sin "server-only" para poder usarse también desde scripts (migración de datos).
 */
import { and, eq } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { clientContacts, clients } from "@/db/schema";
import { nameKey } from "./conflicts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = PgDatabase<PgQueryResultHKT, any, any>;

export type ContactInput = { contactName: string; contactEmail: string; contactPhone: string; companyName: string | null };

/**
 * Devuelve el id del cliente para una solicitud, creándolo si no existe:
 * - Con empresa: la empresa con el mismo nombre normalizado; la persona queda como contacto.
 * - Sin empresa: la persona (cliente tipo "persona") que ya usó ese correo.
 * Los contactos agregados así no están verificados: la firma puede corregir o unir clientes.
 */
export async function resolveClient(db: Db, input: ContactInput): Promise<string> {
  const email = input.contactEmail.trim().toLowerCase();
  const company = input.companyName?.trim();

  if (company) {
    const key = nameKey(company) || company.toLowerCase();
    let [client] = await db
      .select({ id: clients.id })
      .from(clients)
      .where(and(eq(clients.kind, "empresa"), eq(clients.nameKey, key)))
      .limit(1);
    if (!client) {
      [client] = await db.insert(clients).values({ kind: "empresa", name: company, nameKey: key }).returning({ id: clients.id });
    }
    await db
      .insert(clientContacts)
      .values({ clientId: client.id, name: input.contactName, email, phone: input.contactPhone })
      .onConflictDoNothing();
    return client.id;
  }

  const [existing] = await db
    .select({ id: clients.id })
    .from(clientContacts)
    .innerJoin(clients, eq(clientContacts.clientId, clients.id))
    .where(and(eq(clientContacts.email, email), eq(clients.kind, "persona")))
    .limit(1);
  if (existing) return existing.id;

  const [client] = await db
    .insert(clients)
    .values({
      kind: "persona",
      name: input.contactName,
      nameKey: nameKey(input.contactName) || input.contactName.toLowerCase(),
      email,
      phone: input.contactPhone,
    })
    .returning({ id: clients.id });
  await db.insert(clientContacts).values({ clientId: client.id, name: input.contactName, email, phone: input.contactPhone });
  return client.id;
}
