/**
 * Se corre antes de compilar en la nube (script "vercel-build"):
 * 1. Aplica las migraciones pendientes.
 * 2. Si la base está vacía, carga el catálogo propuesto; si no, no lo toca.
 *    En los dos casos agrega los servicios nuevos y aplica los precios aprobados a los que siguen en borrador.
 * 3. Carga planes y plantillas de EJEMPLO si no existen (no toca los que ya estén).
 * Nunca borra datos de una base que ya tenga servicios.
 */
import { config } from "dotenv";
import { execSync } from "node:child_process";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";

config({ path: ".env.local" });
// Para migrar conviene la conexión directa (sin pooler) si existe.
const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) {
  console.error("Falta DATABASE_URL: conecta la base de datos en el proyecto de Vercel.");
  process.exit(1);
}
const sql = postgres(url, { max: 1 });
await migrate(drizzle(sql), { migrationsFolder: "drizzle" });
console.log("Migraciones aplicadas.");
const [{ n }] = await sql`select count(*)::int as n from services`;
await sql.end();

const env = { ...process.env, DATABASE_URL: url };
const run = (cmd: string) => execSync(cmd, { stdio: "inherit", env });
if (n === 0) {
  console.log("Base vacía: cargando el catálogo propuesto.");
  run("npx tsx src/db/seed.ts");
} else {
  console.log(`La base ya tiene ${n} servicios: solo se agregan los servicios nuevos del catálogo.`);
}
// También con la base recién cargada: aquí se aplican los precios aprobados y los textos.
run("npx tsx scripts/servicios-nuevos.mts");
run("npx tsx scripts/planes-ejemplo.mts");
run("npx tsx scripts/plantillas-ejemplo.mts");
