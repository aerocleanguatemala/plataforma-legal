/**
 * Asocia las solicitudes existentes a clientes del CRM (se corre una vez tras la migración 0005).
 * Uso: npm run vincular-clientes
 */
import { config } from "dotenv";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { asc, eq, isNull } from "drizzle-orm";
import * as schema from "../src/db/schema";
import { resolveClient } from "../src/lib/clients";

config({ path: ".env.local" });
const sql = postgres(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });
const rows = await db.select().from(schema.serviceRequests).where(isNull(schema.serviceRequests.clientId)).orderBy(asc(schema.serviceRequests.createdAt));
for (const r of rows) {
  await db.transaction(async (tx) => {
    const clientId = await resolveClient(tx, r);
    await tx.update(schema.serviceRequests).set({ clientId }).where(eq(schema.serviceRequests.id, r.id));
  });
}
console.log(`${rows.length} solicitudes asociadas a clientes.`);
await sql.end();
