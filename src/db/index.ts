import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { pg?: ReturnType<typeof postgres> };

const client =
  globalForDb.pg ??
  // En la nube (Vercel) cada función abre pocas conexiones; prepare:false permite usar el pooler de Neon.
  postgres(process.env.DATABASE_URL!, process.env.VERCEL ? { max: 3, prepare: false } : { max: 10 });
if (process.env.NODE_ENV !== "production") globalForDb.pg = client;

export const db = drizzle(client, { schema });
export * from "./schema";
