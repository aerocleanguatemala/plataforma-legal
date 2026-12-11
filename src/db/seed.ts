/**
 * Carga el catálogo propuesto (src/db/data/catalogo-propuesto.tsv).
 * TODOS los precios son referencias preliminares: los servicios quedan como borrador
 * y con "precio por confirmar" hasta que el fundador los apruebe desde el panel.
 *
 * Uso: npx tsx src/db/seed.ts   (BORRA servicios, solicitudes y bitácoras existentes)
 */
import { config } from "dotenv";
config({ path: ".env.local" });

import { readFileSync } from "node:fs";
import path from "node:path";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as s from "./schema";
import { pricingConfigSchema, type PricingConfig } from "../lib/quote/types";
import { slugify } from "../lib/slug";
import { detailedServices } from "./data/servicios-detallados";
import { RUBROS } from "./data/rubros";
import { LITIGATION_INTAKE } from "./data/litigation-intake";

const client = postgres(process.env.DATABASE_URL!, { max: 1 });
const db = drizzle(client, { schema: s });



/** Entrada por problema, en palabras del cliente. Los servicios se buscan por nombre exacto. */
const NEEDS: { slug: string; title: string; description: string; services: string[] }[] = [
  {
    slug: "abrir-una-empresa",
    title: "Quiero abrir una empresa",
    description: "Desde reservar el nombre hasta tener tu empresa inscrita y lista para facturar.",
    services: [
      "Consulta y reserva de nombre de empresa o sociedad",
      "Constitución de sociedad anónima",
      "Constitución de sociedad de responsabilidad limitada",
      "Inscripción de comerciante individual y empresa",
      "Inscripción o actualización ante SAT (NIT, RTU)",
      "Búsqueda de antecedentes de marca",
      "Registro de marca",
    ],
  },
  {
    slug: "cambiar-algo-de-mi-empresa",
    title: "Necesito cambiar algo de mi empresa",
    description: "Dirección, nombre, socios, capital o representante legal.",
    services: [
      "Cambio de domicilio o dirección",
      "Nombramiento o remoción de representante legal",
      "Modificación de escritura social (cambio general)",
      "Cambio de denominación o razón social",
      "Ampliación o cambio de objeto social",
      "Transmisión de acciones",
      "Aumento de capital",
    ],
  },
  {
    slug: "empresa-en-regla",
    title: "Quiero tener mi empresa en regla",
    description: "Revisamos lo que falta y te ayudamos a cumplir a tiempo.",
    services: [
      "Diagnóstico legal de la empresa",
      "Mantenimiento corporativo anual (asamblea anual, actas, nombramientos)",
      "Obligaciones anuales ante el Registro Mercantil",
      "Acta de asamblea de accionistas",
      "Autorización y registro de libros corporativos",
    ],
  },
  {
    slug: "necesito-un-contrato",
    title: "Necesito un contrato",
    description: "Con clientes, proveedores, empleados o para alquilar un local.",
    services: [
      "Contrato de prestación de servicios",
      "Acuerdo de confidencialidad",
      "Arrendamiento comercial",
      "Contrato individual de trabajo",
      "Compraventa mercantil o suministro",
      "Contrato de distribución",
      "Contrato de franquicia",
      "Revisión de un contrato existente",
    ],
  },
  {
    slug: "me-deben-dinero",
    title: "Me deben dinero",
    description: "Desde una carta de requerimiento hasta el cobro judicial.",
    services: [
      "Carta de abogado (requerimiento o respuesta)",
      "Cobro extrajudicial",
      "Reconocimiento de deuda",
      "Convenio de reestructuración de deuda",
      "Cobro judicial (juicio ejecutivo)",
    ],
  },
  {
    slug: "tengo-un-conflicto",
    title: "Me demandaron o tengo un conflicto",
    description: "Un abogado evalúa tu caso y te dice cuáles son tus opciones.",
    services: [
      "Evaluación inicial de caso",
      "Litigio civil y mercantil",
      "Litigio laboral (defensa del empleador)",
      "Disputas societarias",
      "Contencioso administrativo",
      "Amparo e inconstitucionalidad",
      "Arbitraje",
    ],
  },
  {
    slug: "proteger-mi-marca",
    title: "Quiero proteger mi marca",
    description: "Verifica que esté disponible, regístrala y vigílala.",
    services: [
      "Búsqueda de antecedentes de marca",
      "Registro de marca",
      "Registro de nombre comercial",
      "Renovación de marca",
      "Vigilancia de marca (monitoreo anual)",
      "Oposición a registro de marca de un tercero",
      "Registro de derechos de autor (obras y software)",
    ],
  },
  {
    slug: "alguien-actue-por-mi",
    title: "Necesito que alguien actúe por mí",
    description: "Mandatos, poderes, legalizaciones y declaraciones juradas.",
    services: [
      "Mandato especial",
      "Mandato general o judicial con representación",
      "Revocatoria de mandato",
      "Legalización de firmas y actas notariales simples",
      "Legalización de documentos (copias)",
      "Declaración jurada",
    ],
  },
  {
    slug: "problema-con-sat-o-gobierno",
    title: "Tengo un problema con la SAT o el gobierno",
    description: "Ajustes, multas, sanciones o resoluciones que quieres impugnar.",
    services: [
      "Defensa ante la SAT (ajustes, multas y cobros)",
      "Defensa ante instituciones de gobierno (sanciones y resoluciones)",
      "Recurso de revocatoria",
      "Recurso de reposición",
      "Contencioso administrativo",
      "Recurso de casación en lo contencioso administrativo",
    ],
  },
];

/** Correspondencia entre el catálogo propuesto y las fichas detalladas de la Entrega 1. */
const DETAILED_BY_NAME: Record<string, string> = {
  "Constitución de sociedad anónima": "constitucion-sociedad-anonima",
  "Modificación de escritura social (cambio general)": "modificacion-escritura-social",
  "Pagaré": "pagare",
  "Contrato de prestación de servicios": "contrato-servicios",
  "Mandato especial": "mandato",
  "Evaluación inicial de caso": "evaluacion-caso",
};

type Row = {
  rubro: string;
  area: string;
  servicio: string;
  recomendacion: string;
  tipo: "Fijo" | "Variable" | "Personalizado";
  desde: number | null;
  hasta: number | null;
  terceros: string;
  plazo: string;
  notario: string;
  registro: string;
};

function readCatalog(): Row[] {
  const file = path.join(__dirname, "data", "catalogo-propuesto.tsv");
  const [header, ...lines] = readFileSync(file, "utf8").trim().split("\n");
  const cols = header.split("\t");
  return lines.map((line) => {
    const cells = line.split("\t");
    const o = Object.fromEntries(cols.map((c, i) => [c, (cells[i] ?? "").trim()]));
    return {
      ...o,
      desde: o.desde ? Number(o.desde) : null,
      hasta: o.hasta ? Number(o.hasta) : null,
    } as Row;
  });
}

const TYPE: Record<Row["tipo"], PricingConfig["type"]> = {
  Fijo: "fixed",
  Variable: "variable",
  Personalizado: "custom",
};

function basePricing(row: Row): PricingConfig {
  const type = TYPE[row.tipo];
  const base =
    type !== "custom" && row.desde
      ? [{ key: "honorarios", kind: "honorarios" as const, label: "Honorarios profesionales", amount: row.desde * 100, taxable: true }]
      : [];
  return pricingConfigSchema.parse({
    type: base.length ? type : "custom",
    currency: "GTQ",
    taxLabel: "IVA",
    taxRate: 0.12,
    base,
    questions: RUBROS[row.rubro]?.litigation ? LITIGATION_INTAKE : [],
  });
}

async function main() {
  await db.delete(s.needServices);
  await db.delete(s.clientNeeds);
  await db.delete(s.requestEvents);
  await db.delete(s.serviceRequests);
  await db.delete(s.auditLog);
  await db.delete(s.services);
  await db.delete(s.serviceAreas);
  await db.delete(s.serviceCategories);
  await db.delete(s.jurisdictions);

  await db.insert(s.jurisdictions).values({
    code: "GT",
    name: "Guatemala",
    currency: "GTQ",
    taxLabel: "IVA",
    taxRate: "0.1200",
  });

  const rows = readCatalog();

  // Rubros
  const rubroIds = new Map<string, string>();
  for (const [i, name] of Object.keys(RUBROS).entries()) {
    const [c] = await db
      .insert(s.serviceCategories)
      .values({ slug: RUBROS[name].slug, name, description: RUBROS[name].description, sortOrder: i + 1 })
      .returning();
    rubroIds.set(name, c.id);
  }

  // Áreas, en el orden en que aparecen en la hoja
  const areaIds = new Map<string, string>();
  for (const r of rows) {
    const key = `${r.rubro}::${r.area}`;
    if (areaIds.has(key)) continue;
    const [a] = await db
      .insert(s.serviceAreas)
      .values({
        categoryId: rubroIds.get(r.rubro)!,
        slug: `${RUBROS[r.rubro].slug}-${slugify(r.area)}`,
        name: r.area,
        sortOrder: areaIds.size + 1,
      })
      .returning();
    areaIds.set(key, a.id);
  }

  // Servicios
  const detailed = new Map(detailedServices.map((d) => [d.slug, d]));
  const serviceIds = new Map<string, string>();
  for (const [i, r] of rows.entries()) {
    const d = DETAILED_BY_NAME[r.servicio] ? detailed.get(DETAILED_BY_NAME[r.servicio]) : undefined;
    const pricing = d ? d.pricing : basePricing(r);
    const notes = [
      r.desde || r.hasta ? `Rango propuesto: Q${r.desde ?? "?"} a Q${r.hasta ?? "?"} sin IVA.` : null,
      `Costos de terceros: ${r.terceros}.`,
      r.notario === "Por validar" || r.registro === "Por validar" ? "Requisito de notario o registro por validar." : null,
    ]
      .filter(Boolean)
      .join(" ");
    const [svc] = await db
      .insert(s.services)
      .values({
        slug: slugify(r.servicio).slice(0, 120),
        jurisdictionCode: "GT",
        categoryId: rubroIds.get(r.rubro)!,
        areaId: areaIds.get(`${r.rubro}::${r.area}`)!,
        name: r.servicio,
        summary: d?.summary ?? RUBROS[r.rubro].summary,
        description: d?.description ?? RUBROS[r.rubro].summary,
        scope: d?.scope ?? [],
        excluded: d?.excluded ?? [],
        deliverables: d?.deliverables ?? [],
        requirements: d?.requirements ?? [],
        estimatedTime: r.plazo,
        pricingType: pricing.type,
        pricing,
        requiresNotary: r.notario === "Sí",
        requiresRegistry: r.registro === "Sí",
        requiresLawyerReview: true,
        terms: d?.terms ?? "",
        isDraft: true,
        priceConfirmed: false,
        recommendation: r.recomendacion,
        internalNotes: notes,
        sortOrder: i + 1,
      })
      .returning({ id: s.services.id });
    serviceIds.set(r.servicio, svc.id);
  }

  // Entradas por problema
  for (const [i, n] of NEEDS.entries()) {
    const [need] = await db
      .insert(s.clientNeeds)
      .values({ slug: n.slug, title: n.title, description: n.description, sortOrder: i + 1 })
      .returning();
    const links = n.services.map((name, j) => {
      const id = serviceIds.get(name);
      if (!id) throw new Error(`Servicio no encontrado para "${n.title}": ${name}`);
      return { needId: need.id, serviceId: id, sortOrder: j + 1 };
    });
    await db.insert(s.needServices).values(links);
  }

  console.log(`Catálogo cargado: ${rubroIds.size} rubros, ${areaIds.size} áreas, ${serviceIds.size} servicios, ${NEEDS.length} entradas por problema.`);
  await client.end();
}

main().catch(async (e) => {
  console.error(e);
  await client.end();
  process.exit(1);
});
