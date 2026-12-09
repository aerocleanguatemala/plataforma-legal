/**
 * Carga 3 planes de EJEMPLO (borrador, sin precio) para probar suscripciones y créditos.
 * Contenido y cantidades son una propuesta: la firma decide planes, precios y créditos finales.
 * No toca planes que ya existan con el mismo identificador.
 * Uso: npm run planes-ejemplo
 */
import { config } from "dotenv";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { inArray } from "drizzle-orm";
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

const PLANES = [
  {
    slug: "arranque", name: "Arranque", sortOrder: 1,
    description: "Para emprendedores que empiezan a formalizar su negocio.",
    features: ["Seguimiento de tus asuntos en el portal"],
    allowances: [["Consultas legales (1 hora)", 2, CONSULTA], ["Contratos y documentos sencillos", 1, SENCILLOS]] as const,
  },
  {
    slug: "pyme", name: "Pyme", sortOrder: 2,
    description: "Para pequeñas empresas con operación mensual constante.",
    features: ["Seguimiento de tus asuntos en el portal", "Abogado asignado a tu empresa"],
    allowances: [
      ["Consultas legales (1 hora)", 4, CONSULTA], ["Contratos y documentos sencillos", 2, SENCILLOS],
      ["Documentos corporativos", 1, CORPORATIVOS], ["Revisión de contratos", 1, REVISION],
    ] as const,
  },
  {
    slug: "empresa", name: "Empresa", sortOrder: 3,
    description: "Para empresas medianas con varias áreas que necesitan apoyo legal.",
    features: ["Seguimiento de tus asuntos en el portal", "Abogado asignado a tu empresa"],
    allowances: [
      ["Consultas legales (1 hora)", 8, CONSULTA], ["Contratos y documentos sencillos", 4, SENCILLOS],
      ["Contratos comerciales", 1, COMERCIALES], ["Documentos corporativos", 2, CORPORATIVOS],
      ["Revisión de contratos", 2, REVISION], ["Cartas de abogado", 1, CARTA],
    ] as const,
  },
];

const slugs = [...new Set(PLANES.flatMap((p) => p.allowances.flatMap((a) => [...a[2]])))];
const found = await db.select({ id: schema.services.id, slug: schema.services.slug }).from(schema.services).where(inArray(schema.services.slug, slugs));
const idOf = new Map(found.map((s) => [s.slug, s.id]));
const missing = slugs.filter((s) => !idOf.has(s));
if (missing.length) console.warn("Servicios no encontrados (se omiten):", missing.join(", "));

for (const p of PLANES) {
  const { allowances, ...plan } = p;
  const [created] = await db
    .insert(schema.subscriptionPlans)
    .values({ ...plan, priceMonthly: null, isDraft: true, active: true })
    .onConflictDoNothing()
    .returning({ id: schema.subscriptionPlans.id });
  if (!created) { console.log(`Ya existía: ${p.slug}`); continue; }
  await db.insert(schema.planAllowances).values(
    allowances.map(([name, quantity, list], i) => ({
      planId: created.id, name, quantity, sortOrder: i,
      serviceIds: list.map((s) => idOf.get(s)).filter((x): x is string => !!x),
    })),
  );
  console.log(`Creado: ${p.name}`);
}
await sql.end();
