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

config({ path: ".env.local" });
const sql = postgres(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

const CONSULTA = ["consulta-legal-por-hora"];
const SENCILLOS = ["acuerdo-de-confidencialidad", "contrato-individual-de-trabajo", "pagare", "letra-de-cambio", "reconocimiento-de-deuda"];
const CORPORATIVOS = ["acta-de-asamblea-de-accionistas", "resoluciones-del-organo-de-administracion", "nombramiento-o-remocion-de-representante-legal", "certificaciones-y-constancias-registrales"];
const REVISION = ["revision-de-un-contrato-existente"];
const COMERCIALES = ["contrato-de-prestacion-de-servicios", "compraventa-mercantil-o-suministro", "contrato-de-distribucion", "arrendamiento-comercial"];
const CARTA = ["carta-de-abogado-requerimiento-o-respuesta"];
const EVALUACION = ["evaluacion-inicial-de-caso"];
const DEMANDA = ["litigio-civil-y-mercantil", "cobro-judicial-juicio-ejecutivo"];

// Precios que dio la firma (12 dic): Q1,500, Q4,500 y Q7,000 al mes (el premium entre Q6,500 y Q7,000, por confirmar).
// Reuniones virtuales; en Pyme y Empresa pueden ser presenciales según disponibilidad. En litigio, solo lo inicial.
const NO_INCLUIDO = "Los gastos de registro, aranceles, timbres e impuestos se pagan aparte.";
const PLANES = [
  {
    slug: "arranque", name: "Arranque", sortOrder: 1, priceMonthly: 150_000,
    description: "Para emprendedores que empiezan a formalizar su negocio.",
    features: ["Reuniones por videollamada", "Seguimiento de tus asuntos en el portal", "Respuesta en menos de 24 horas"],
    restrictions: [
      "Las reuniones son solo en línea (videollamada).",
      "No incluye conflictos ni juicios: se cotizan aparte.",
      NO_INCLUIDO,
    ],
    allowances: [["Reuniones de asesoría en línea (1 hora)", 2, CONSULTA], ["Contratos y documentos sencillos", 1, SENCILLOS]] as const,
  },
  {
    slug: "pyme", name: "Pyme", sortOrder: 2, priceMonthly: 450_000,
    description: "Para pequeñas empresas con operación mensual constante.",
    features: ["Reuniones por videollamada; pueden ser presenciales según disponibilidad", "Abogado asignado a tu empresa", "Seguimiento de tus asuntos en el portal", "Respuesta en menos de 24 horas"],
    restrictions: [
      "Las reuniones presenciales dependen de la disponibilidad de calendario.",
      "En conflictos, el plan cubre la evaluación inicial del caso. La demanda y el resto del juicio se cotizan aparte.",
      NO_INCLUIDO,
    ],
    allowances: [
      ["Reuniones de asesoría (1 hora)", 2, CONSULTA], ["Contratos y documentos sencillos", 2, SENCILLOS],
      ["Documentos corporativos", 1, CORPORATIVOS], ["Revisión de contratos", 1, REVISION],
      ["Evaluación inicial de un conflicto", 1, EVALUACION],
    ] as const,
  },
  {
    slug: "empresa", name: "Empresa", sortOrder: 3, priceMonthly: 700_000,
    description: "Para empresas medianas con varias áreas que necesitan apoyo legal.",
    features: ["4 reuniones al mes, virtuales o presenciales según disponibilidad", "Abogado asignado a tu empresa", "Seguimiento de tus asuntos en el portal", "Respuesta en menos de 24 horas"],
    restrictions: [
      "Las reuniones presenciales dependen de la disponibilidad de calendario.",
      "En conflictos, el plan cubre la evaluación inicial y la demanda inicial. Audiencias, pruebas, recursos y el resto del juicio se cotizan aparte.",
      NO_INCLUIDO,
    ],
    allowances: [
      ["Reuniones de asesoría (1 hora)", 4, CONSULTA], ["Contratos y documentos sencillos", 4, SENCILLOS],
      ["Contratos comerciales", 1, COMERCIALES], ["Documentos corporativos", 2, CORPORATIVOS],
      ["Revisión de contratos", 2, REVISION], ["Cartas de abogado", 1, CARTA],
      ["Evaluación inicial de un conflicto", 1, EVALUACION],
      ["Demanda inicial (solo el primer escrito)", 1, DEMANDA],
    ] as const,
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
  const rows = allowances.map(([name, quantity, list], i) => ({
    name, quantity, sortOrder: i,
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
  const RENAMED: Record<string, string> = { "Consultas legales (1 hora)": p.slug === "arranque" ? "Reuniones de asesoría en línea (1 hora)" : "Reuniones de asesoría (1 hora)" };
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
