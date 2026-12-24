/**
 * Carga los 3 planes (borrador) con los precios que dio la firma, créditos y restricciones.
 * Los créditos y las restricciones son una propuesta: la firma los valida.
 * Sin opciones no toca planes que ya existan; con --actualizar les aplica precio, textos y créditos.
 * Uso: npm run planes-ejemplo [-- --actualizar]
 */
import { config } from "dotenv";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { eq, inArray } from "drizzle-orm";
import * as schema from "../src/db/schema";
import { TARJETA } from "../src/db/data/planes-restricciones";

config({ path: ".env.local" });
const sql = postgres(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

// Pablo (21 dic 2026): el análisis de un conflicto ya no tiene cupo propio, usa una asesoría.
const ASESORIA = ["consulta-legal-por-hora", "evaluacion-inicial-de-caso"];
// Un solo cupo de documentos: contratos simples, pagarés, revisiones, cartas y legalizaciones.
const DOCUMENTOS = [
  "acuerdo-de-confidencialidad", "contrato-individual-de-trabajo", "contrato-de-prestacion-de-servicios", "contrato-de-arrendamiento-local-oficina-o-vivienda",
  "compraventa-mercantil", "contrato-de-consignacion", "pagare", "letra-de-cambio", "reconocimiento-de-deuda",
  "revision-de-un-contrato-existente", "carta-de-abogado-requerimiento-o-respuesta",
  "legalizacion-de-firmas-y-actas-notariales-simples", "legalizacion-de-documentos-copias",
];
// Actas y nombramientos cuentan como documento solo en Pyme y Empresa.
const CORPORATIVOS = ["acta-de-asamblea-de-accionistas", "resoluciones-del-organo-de-administracion", "nombramiento-o-remocion-de-representante-legal", "certificaciones-y-constancias-registrales"];
const MARCA = ["registro-de-marca"];
const SOCIEDAD = [
  "constitucion-de-sociedad-anonima", "constitucion-de-sociedad-de-responsabilidad-limitada", "constitucion-de-sociedad-emergente-o-de-emprendimiento",
  "modificacion-de-escritura-social-cambio-general", "cambio-de-domicilio-o-direccion", "cambio-de-denominacion-o-razon-social",
  "ampliacion-o-cambio-de-objeto-social", "aumento-de-capital", "reduccion-de-capital",
];
const LITIGIO = [
  "litigio-civil", "cobro-judicial-juicio-ejecutivo", "ejecucion-de-garantia-en-la-via-de-apremio-hipoteca-o-prenda",
  "desocupacion-de-inmueble-inquilino-que-no-se-quiere-salir", "litigio-laboral",
];

// Restricciones: viven en src/db/data/planes-restricciones.ts (la tarjeta muestra las 8 principales;
// los términos de cada plan leen la lista completa de ahí).
type A = readonly [string, number, string[], "mes" | "año"];
// Pablo aprobó los planes completos el 21 dic 2026; precios Pyme Q2,900 y Empresa Q5,900 ("probemos así", 21 dic). Pago anual = 10 mensualidades (2 meses gratis), sin botón de cobro todavía.
const anual = (q: number) => `Pago anual: Q${q.toLocaleString("en-US")} + IVA (2 meses gratis). Pídelo a la firma.`;
const PLANES: { slug: string; name: string; sortOrder: number; priceMonthly: number; description: string; features: string[]; restrictions: string[]; allowances: A[] }[] = [
  {
    slug: "arranque", name: "Arranque", sortOrder: 1, priceMonthly: 99_000,
    description: "Para emprendedores y negocios pequeños que necesitan a su abogado a mano.",
    features: ["3 documentos y 1 asesoría en línea al mes", "Seguimiento de todo en tu portal", "Respuesta en menos de 24 horas", anual(9_900)],
    restrictions: TARJETA.arranque,
    allowances: [
      ["Documentos", 3, DOCUMENTOS, "mes"],
      ["Asesorías en línea (1 hora)", 1, ASESORIA, "mes"],
    ],
  },
  {
    slug: "pyme", name: "Pyme", sortOrder: 2, priceMonthly: 290_000,
    description: "Para pequeñas y medianas empresas con contratos y trámites todos los meses.",
    features: ["6 documentos y 3 asesorías en línea al mes", "1 registro de marca y 1 litigio sencillo al año (gastos aparte)", "Abogado asignado a tu empresa", "Seguimiento de todo en tu portal", "Respuesta en menos de 24 horas", anual(29_000)],
    restrictions: TARJETA.pyme,
    allowances: [
      ["Documentos (incluye actas y nombramientos)", 6, [...DOCUMENTOS, ...CORPORATIVOS], "mes"],
      ["Asesorías en línea (1 hora)", 3, ASESORIA, "mes"],
      ["Registro de marca (gastos aparte)", 1, MARCA, "año"],
      ["Litigio (gastos aparte)", 1, LITIGIO, "año"],
    ],
  },
  {
    slug: "empresa", name: "Empresa", sortOrder: 3, priceMonthly: 590_000,
    description: "Para empresas con operación constante que quieren un departamento legal externo.",
    features: ["10 documentos y 5 asesorías al mes", "Hasta 2 de tus 5 asesorías del mes pueden ser presenciales", "2 registros de marca, 1 sociedad y 2 litigios sencillos al año (gastos aparte)", "Abogado asignado a tu empresa", "Seguimiento de todo en tu portal", "Respuesta en menos de 24 horas", anual(59_000)],
    restrictions: TARJETA.empresa,
    allowances: [
      ["Documentos (incluye actas y nombramientos)", 10, [...DOCUMENTOS, ...CORPORATIVOS], "mes"],
      ["Asesorías (1 hora), en línea o presenciales", 5, ASESORIA, "mes"],
      ["Registro de marca (gastos aparte)", 2, MARCA, "año"],
      ["Constitución o modificación de sociedad (gastos aparte)", 1, SOCIEDAD, "año"],
      ["Litigios (gastos aparte)", 2, LITIGIO, "año"],
    ],
  },
];
const UPDATE = process.argv.includes("--actualizar");

const slugs = [...new Set(PLANES.flatMap((p) => p.allowances.flatMap((a) => [...a[2]])))];
const found = await db.select({ id: schema.services.id, slug: schema.services.slug }).from(schema.services).where(inArray(schema.services.slug, slugs));
const idOf = new Map(found.map((s) => [s.slug, s.id]));
const missing = slugs.filter((s) => !idOf.has(s));
if (missing.length) console.warn("Servicios no encontrados (se omiten):", missing.join(", "));

for (const p of PLANES) {
  const { allowances, ...plan } = p;
  const rows = allowances.map(([name, quantity, list, period], i) => ({
    name, quantity, period, sortOrder: i,
    serviceIds: list.map((s) => idOf.get(s)).filter((x): x is string => !!x),
  }));
  const [created] = await db
    .insert(schema.subscriptionPlans)
    .values({ ...plan, isDraft: true, active: true })
    .onConflictDoNothing()
    .returning({ id: schema.subscriptionPlans.id });
  if (created) {
    await db.insert(schema.planAllowances).values(rows.map((r) => ({ ...r, planId: created.id })));
    console.log(`Creado: ${p.name}`);
    continue;
  }
  if (!UPDATE) { console.log(`Ya existía: ${p.slug} (usa --actualizar para aplicar precios y contenido)`); continue; }
  // Actualiza precio, textos y créditos. Un crédito ya usado por un cliente no se borra (queda en su historial).
  const [existing] = await db.select().from(schema.subscriptionPlans).where(eq(schema.subscriptionPlans.slug, p.slug));
  await db.update(schema.subscriptionPlans)
    .set({ name: plan.name, description: plan.description, priceMonthly: plan.priceMonthly, features: plan.features, restrictions: plan.restrictions, updatedAt: new Date() })
    .where(eq(schema.subscriptionPlans.id, existing.id));
  const current = await db.select().from(schema.planAllowances).where(eq(schema.planAllowances.planId, existing.id));
  const byName = new Map(current.map((a) => [a.name, a]));
  // Nombres anteriores que cambiaron (para no perder el historial de uso).
  const ases = p.slug === "empresa" ? "Asesorías (1 hora), en línea o presenciales" : "Asesorías en línea (1 hora)";
  const docs = p.slug === "arranque" ? "Documentos" : "Documentos (incluye actas y nombramientos)";
  const RENAMED: Record<string, string> = {
    "Consultas legales (1 hora)": ases,
    "Reuniones de asesoría en línea (1 hora)": ases,
    "Reuniones de asesoría (1 hora)": ases,
    "Asesorías (1 hora)": ases,
    "Asesorías en línea (1 hora)": ases,
    "Contratos y documentos sencillos": docs,
    "Contratos simples": docs,
    "Registro de marca": "Registro de marca (gastos aparte)",
    "Constitución o modificación de sociedad": "Constitución o modificación de sociedad (gastos aparte)",
    Litigio: "Litigio (gastos aparte)",
    Litigios: "Litigios (gastos aparte)",
  };
  for (const [oldName, newName] of Object.entries(RENAMED)) {
    const a = byName.get(oldName);
    if (a && !byName.has(newName)) { byName.delete(oldName); byName.set(newName, a); }
  }
  const keep = new Set<string>();
  for (const r of rows) {
    const a = byName.get(r.name);
    if (a) {
      await db.update(schema.planAllowances).set(r).where(eq(schema.planAllowances.id, a.id));
      keep.add(a.id);
    } else {
      await db.insert(schema.planAllowances).values({ ...r, planId: existing.id });
    }
  }
  for (const a of current.filter((a) => !keep.has(a.id))) {
    await db.delete(schema.planAllowances).where(eq(schema.planAllowances.id, a.id)).catch(() => console.warn(`No se borró "${a.name}" (ya tiene uso).`));
  }
  console.log(`Actualizado: ${p.name}`);
}
await sql.end();
