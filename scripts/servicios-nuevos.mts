/**
 * Agrega al catálogo los servicios del TSV que todavía no existen en la base (por slug), sin tocar los demás.
 * Quedan como borrador y con "precio por confirmar". Se corre en la nube antes de compilar.
 * Uso: npx tsx scripts/servicios-nuevos.mts
 */
import { config } from "dotenv";
config({ path: ".env.local" });

import { readFileSync } from "node:fs";
import postgres from "postgres";
import { slugify } from "../src/lib/slug";

const RUBRO_SLUG: Record<string, string> = {
  "Corporativo y societario": "corporativo",
  "Contratos y documentos": "contratos",
  "Registros, trámites y notariado": "registros",
  "Litigio y disputas": "litigio",
  Asesoría: "asesoria",
};

const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
const [header, ...lines] = readFileSync("src/db/data/catalogo-propuesto.tsv", "utf8").trim().split("\n");
const cols = header.split("\t");
const rows = lines.map((l) => Object.fromEntries(cols.map((c, i) => [c, (l.split("\t")[i] ?? "").trim()])));

const existing = new Set((await sql<{ slug: string }[]>`select slug from services`).map((r) => r.slug));
let added = 0;
for (const r of rows) {
  const slug = slugify(r.servicio).slice(0, 120);
  if (existing.has(slug)) continue;
  const rubro = RUBRO_SLUG[r.rubro];
  const [cat] = await sql<{ id: string }[]>`select id from service_categories where slug = ${rubro}`;
  if (!cat) throw new Error(`Rubro no encontrado: ${r.rubro}`);
  const areaSlug = `${rubro}-${slugify(r.area)}`;
  let [area] = await sql<{ id: string }[]>`select id from service_areas where slug = ${areaSlug}`;
  if (!area) {
    const [{ n }] = await sql<{ n: number }[]>`select coalesce(max(sort_order), 0)::int + 1 as n from service_areas`;
    [area] = await sql<{ id: string }[]>`
      insert into service_areas (category_id, slug, name, sort_order) values (${cat.id}, ${areaSlug}, ${r.area}, ${n}) returning id`;
  }
  const [{ n }] = await sql<{ n: number }[]>`select coalesce(max(sort_order), 0)::int + 1 as n from services`;
  const pricing = { type: "custom", currency: "GTQ", taxLabel: "IVA", taxRate: 0.12, base: [], questions: [] };
  await sql`
    insert into services (slug, jurisdiction_code, category_id, area_id, name, summary, description, scope, excluded, deliverables,
      requirements, estimated_time, pricing_type, pricing, requires_notary, requires_registry, requires_lawyer_review, terms,
      is_draft, price_confirmed, recommendation, internal_notes, sort_order)
    values (${slug}, 'GT', ${cat.id}, ${area.id}, ${r.servicio},
      'Un abogado revisa tu caso y te envía la cotización.', 'Un abogado revisa tu caso y te envía la cotización.',
      '{}', '{}', '{}', '{}', ${r.plazo}, 'custom', ${sql.json(pricing)},
      ${r.notario === "Sí"}, ${r.registro === "Sí"}, true, '', true, false, ${r.recomendacion},
      ${`Servicio nuevo pedido por el fundador. Costos de terceros: ${r.terceros}.`}, ${n})`;
  added++;
  console.log(`+ ${r.servicio}`);
}
console.log(added ? `Servicios nuevos agregados: ${added}.` : "No hay servicios nuevos que agregar.");
await sql.end();
