/**
 * Pone una base que ya tiene catálogo al día con el TSV, sin borrar nada de lo que el abogado editó:
 * 1. Crea o actualiza los rubros (nombre, descripción, orden) según src/db/data/rubros.ts.
 * 2. Crea las áreas que falten y las ordena como en la hoja.
 * 3. Mueve cada servicio existente a su rubro y área (por slug) y agrega los servicios nuevos
 *    como borrador y con "precio por confirmar". No toca precios, textos ni estado de los existentes.
 * 4. Borra rubros y áreas que quedaron vacíos y ya no están en la hoja.
 * 5. Pone al día las entradas "¿Qué necesitas?" según src/db/data/needs.ts.
 * 6. Pone los honorarios en los servicios que siguen en borrador.
 * 7. Publica (quita el borrador) los servicios que se ofrecen con "Cotizar".
 * Se corre en la nube antes de compilar. Uso: npx tsx scripts/servicios-nuevos.mts
 */
import { config } from "dotenv";
config({ path: ".env.local" });

import { readFileSync } from "node:fs";
import postgres from "postgres";
import { slugify } from "../src/lib/slug";
import { RUBROS } from "../src/db/data/rubros";
import { LITIGATION_INTAKE } from "../src/db/data/litigation-intake";
import { NEEDS } from "../src/db/data/needs";
import { NOTA_HORA, NOTA_RESTRICCIONES, precioDe } from "../src/db/data/precios";
import { RENAMED_SERVICES, RETIRED_SERVICES } from "../src/db/data/cambios-catalogo";
import { RESUMENES } from "../src/db/data/resumenes";
import { SERVICIOS_COTIZAR } from "../src/db/data/servicios-cotizar";

const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
const [header, ...lines] = readFileSync("src/db/data/catalogo-propuesto.tsv", "utf8").trim().split("\n");
const cols = header.split("\t");
const rows = lines.map((l) => Object.fromEntries(cols.map((c, i) => [c, (l.split("\t")[i] ?? "").trim()])));

// 1. Rubros
const catIds = new Map<string, string>();
for (const [i, [name, r]] of Object.entries(RUBROS).entries()) {
  const [c] = await sql<{ id: string }[]>`
    insert into service_categories (slug, name, description, sort_order) values (${r.slug}, ${name}, ${r.description}, ${i + 1})
    on conflict (slug) do update set name = excluded.name, description = excluded.description, sort_order = excluded.sort_order
    returning id`;
  catIds.set(name, c.id);
}

// 2. Áreas, en el orden de la hoja
const areaIds = new Map<string, string>();
for (const r of rows) {
  const key = `${r.rubro}::${r.area}`;
  if (areaIds.has(key)) continue;
  const rubro = RUBROS[r.rubro];
  if (!rubro) throw new Error(`Rubro no definido en rubros.ts: ${r.rubro}`);
  const [a] = await sql<{ id: string }[]>`
    insert into service_areas (category_id, slug, name, sort_order)
    values (${catIds.get(r.rubro)!}, ${`${rubro.slug}-${slugify(r.area)}`}, ${r.area}, ${areaIds.size + 1})
    on conflict (slug) do update set category_id = excluded.category_id, name = excluded.name, sort_order = excluded.sort_order
    returning id`;
  areaIds.set(key, a.id);
}

// 3. Servicios (antes, los cambios de nombre y los retirados)
for (const [oldSlug, name] of Object.entries(RENAMED_SERVICES)) {
  const newSlug = slugify(name).slice(0, 120);
  await sql`update services set slug = ${newSlug}, name = ${name}
    where slug = ${oldSlug} and not exists (select 1 from services where slug = ${newSlug})`;
}
await sql`update services set active = false where slug = any(${RETIRED_SERVICES}) and active`;
const existing = new Set((await sql<{ slug: string }[]>`select slug from services`).map((r) => r.slug));
let added = 0;
let moved = 0;
for (const [i, r] of rows.entries()) {
  const slug = slugify(r.servicio).slice(0, 120);
  const catId = catIds.get(r.rubro)!;
  const areaId = areaIds.get(`${r.rubro}::${r.area}`)!;
  if (existing.has(slug)) {
    const res = await sql`
      update services set category_id = ${catId}, area_id = ${areaId}, sort_order = ${i + 1}
      where slug = ${slug} and (category_id <> ${catId} or area_id is distinct from ${areaId} or sort_order <> ${i + 1})`;
    moved += res.count;
    continue;
  }
  const rubro = RUBROS[r.rubro];
  const pricing = {
    type: "custom",
    currency: "GTQ",
    taxLabel: "IVA",
    taxRate: 0.12,
    base: [],
    questions: rubro.litigation ? LITIGATION_INTAKE : [],
  };
  await sql`
    insert into services (slug, jurisdiction_code, category_id, area_id, name, summary, description, scope, excluded, deliverables,
      requirements, estimated_time, pricing_type, pricing, requires_notary, requires_registry, requires_lawyer_review, terms,
      is_draft, price_confirmed, recommendation, internal_notes, sort_order)
    values (${slug}, 'GT', ${catId}, ${areaId}, ${r.servicio},
      ${rubro.summary}, ${rubro.summary},
      '{}', '{}', '{}', '{}', ${r.plazo}, 'custom', ${sql.json(pricing)},
      ${r.notario === "Sí"}, ${r.registro === "Sí"}, true, '', true, false, ${r.recomendacion},
      ${`Servicio nuevo pedido por el fundador. Costos de terceros: ${r.terceros}.`}, ${i + 1})`;
  added++;
  console.log(`+ ${r.servicio}`);
}

// 4. Limpieza de rubros y áreas vacíos que ya no están en la hoja
const keepAreas = [...areaIds.values()];
const keepCats = [...catIds.values()];
await sql`delete from service_areas a where a.id <> all(${keepAreas}) and not exists (select 1 from services s where s.area_id = a.id)`;
await sql`delete from service_categories c where c.id <> all(${keepCats})
  and not exists (select 1 from services s where s.category_id = c.id)
  and not exists (select 1 from service_areas a where a.category_id = c.id)`;

// 4b. Textos sencillos de cada servicio: solo en los que siguen en borrador, para no pisar lo que la firma aprobó
let textos = 0;
for (const [slug, texto] of Object.entries(RESUMENES)) {
  const res = await sql`update services set summary = ${texto}, description = ${texto}
    where slug = ${slug} and is_draft and (summary <> ${texto} or description <> ${texto})`;
  textos += res.count;
}

// 5. Entradas "¿Qué necesitas?"
for (const [i, n] of NEEDS.entries()) {
  const [need] = await sql<{ id: string }[]>`
    insert into client_needs (slug, title, description, sort_order) values (${n.slug}, ${n.title}, ${n.description}, ${i + 1})
    on conflict (slug) do update set title = excluded.title, description = excluded.description, sort_order = excluded.sort_order
    returning id`;
  await sql`delete from need_services where need_id = ${need.id}`;
  const all = [...n.services.map((name) => ({ name, extra: false })), ...(n.extras ?? []).map((name) => ({ name, extra: true }))];
  for (const [j, { name, extra }] of all.entries()) {
    const [svc] = await sql<{ id: string }[]>`select id from services where slug = ${slugify(name)}`;
    if (!svc) throw new Error(`Servicio no encontrado para "${n.title}": ${name}`);
    await sql`insert into need_services (need_id, service_id, sort_order, extra) values (${need.id}, ${svc.id}, ${j + 1}, ${extra})`;
  }
}

// 6. Honorarios que dio el fundador (13 dic). Solo servicios en borrador y que no son litigio.
let precios = 0;
for (const r of rows) {
  if (RUBROS[r.rubro]?.litigation) continue;
  const slug = slugify(r.servicio).slice(0, 120);
  const p = precioDe(slug);
  const notas = [p.nota ?? null, p.porHora ? NOTA_HORA : null, p.restricciones ? NOTA_RESTRICCIONES : null].filter(Boolean).join(" ");
  const fixed = !p.cotizar && p.q != null;
  const pricing = {
    type: fixed ? "fixed" : "custom",
    currency: "GTQ",
    taxLabel: "IVA",
    taxRate: 0.12,
    base: fixed
      ? [{ key: "honorarios", kind: "honorarios", label: p.porHora ? "Honorarios (1 hora)" : "Honorarios profesionales", amount: p.q! * 100, taxable: true }]
      : [],
    questions: [],
    ...(notas ? { indicativeNote: notas } : {}),
  };
  const res = await sql`update services set pricing = ${sql.json(pricing)}, pricing_type = ${pricing.type}, price_confirmed = true, updated_at = now()
    where slug = ${slug} and is_draft and (pricing is distinct from ${sql.json(pricing)} or not price_confirmed)`;
  precios += res.count;
}

// 7. Servicios que el fundador aprobó ofrecer con "Cotizar" (23 dic). Una sola vez: la nota interna evita volver a
// publicar una ficha que la firma regresó a borrador desde el panel.
const PUBLICADO = 'Publicado con "Cotizar" (23 dic).';
const publicados = await sql`update services set is_draft = false, internal_notes = concat_ws(' ', nullif(internal_notes, ''), ${PUBLICADO}::text), updated_at = now()
  where slug = any(${SERVICIOS_COTIZAR}) and is_draft and pricing_type = 'custom' and position(${PUBLICADO} in coalesce(internal_notes, '')) = 0`;

console.log(`Catálogo al día: ${added} servicios nuevos, ${moved} reacomodados, ${NEEDS.length} entradas por necesidad, ${textos} textos actualizados, ${precios} precios, ${publicados.count} publicados.`);
await sql.end();
