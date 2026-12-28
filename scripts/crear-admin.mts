/**
 * Convierte una cuenta existente en administradora de la firma.
 * Uso: npm run crear-admin -- correo@ejemplo.com
 * Es el único paso manual: después, los administradores gestionan el equipo desde /admin/equipo.
 */
import { config } from "dotenv";
import postgres from "postgres";

config({ path: ".env.local" });
const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Uso: npm run crear-admin -- correo@ejemplo.com");
  process.exit(1);
}
const sql = postgres(process.env.DATABASE_URL!);
const rows = await sql`update "user" set role = 'admin' where email = ${email} returning name`;
if (rows.length === 0) {
  console.error(`No existe una cuenta con el correo ${email}. Créala primero en /registro.`);
  process.exitCode = 1;
} else {
  await sql`delete from session where user_id = (select id from "user" where email = ${email})`;
  console.log(`${rows[0].name} ahora es administrador. Al ingresar se le pedirá activar la verificación en dos pasos.`);
}
await sql.end();
