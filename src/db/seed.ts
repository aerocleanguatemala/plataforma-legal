/**
 * Datos de ejemplo para desarrollo.
 * TODOS los precios, requisitos y plazos son marcadores de posición y están marcados
 * como borrador (isDraft = true). Deben ser reemplazados por los datos validados del fundador.
 */
import { config } from "dotenv";
config({ path: ".env.local" });

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as s from "./schema";
import { pricingConfigSchema, type PricingConfigInput } from "../lib/quote/types";

const client = postgres(process.env.DATABASE_URL!, { max: 1 });
const db = drizzle(client, { schema: s });

const GT = { currency: "GTQ", taxLabel: "IVA", taxRate: 0.12 };
const Q = (quetzales: number) => quetzales * 100;
const hon = (q: number, label = "Honorarios profesionales") => ({
  key: "honorarios",
  kind: "honorarios" as const,
  label,
  amount: Q(q),
  taxable: true,
});

const pricing = (p: Omit<PricingConfigInput, "currency" | "taxLabel" | "taxRate">) =>
  pricingConfigSchema.parse({ ...GT, ...p });

async function main() {
  await db.delete(s.requestEvents);
  await db.delete(s.serviceRequests);
  await db.delete(s.services);
  await db.delete(s.serviceCategories);
  await db.delete(s.jurisdictions);

  await db.insert(s.jurisdictions).values({
    code: "GT",
    name: "Guatemala",
    currency: "GTQ",
    taxLabel: "IVA",
    taxRate: "0.1200",
  });

  const [empresas, contratos, tramites, disputas] = await db
    .insert(s.serviceCategories)
    .values([
      { slug: "empresas", name: "Empresas y sociedades", description: "Crea, modifica y mantén tu empresa en regla.", sortOrder: 1 },
      { slug: "contratos", name: "Contratos y documentos", description: "Contratos, títulos de crédito y documentos comerciales.", sortOrder: 2 },
      { slug: "tramites", name: "Trámites y registros", description: "Registros, mandatos y trámites administrativos.", sortOrder: 3 },
      { slug: "disputas", name: "Disputas y litigio", description: "Evaluación de casos, cobros y resolución de conflictos.", sortOrder: 4 },
    ])
    .returning();

  await db.insert(s.services).values([
    {
      slug: "constitucion-sociedad-anonima",
      jurisdictionCode: "GT",
      categoryId: empresas.id,
      name: "Constitución de sociedad anónima",
      summary: "Constituye tu empresa con escritura, inscripción y documentos listos para operar.",
      description:
        "Te acompañamos desde la definición de la estructura hasta la inscripción de la sociedad. Un abogado revisa tu información antes de redactar la escritura.",
      scope: [
        "Reunión inicial para definir estructura, capital y administración",
        "Redacción de la escritura constitutiva",
        "Gestión de la inscripción registral",
      ],
      excluded: ["Pactos de accionistas", "Asesoría fiscal y contable", "Trámites ante otras instituciones no listadas"],
      deliverables: ["Escritura constitutiva", "Constancias de inscripción", "Resumen de próximos pasos"],
      requirements: ["Documentos de identificación de los socios", "Nombre propuesto de la sociedad", "Monto de capital y aportes"],
      estimatedTime: "3 a 6 semanas, según los tiempos del registro",
      pricingType: "variable",
      pricing: pricing({
        type: "variable",
        base: [
          hon(6000),
          { key: "registro", kind: "tasa_gubernamental", label: "Tasas registrales (estimado)", amount: Q(1500), taxable: false },
          { key: "notarial", kind: "gasto_notarial", label: "Timbres y gastos notariales (estimado)", amount: Q(500), taxable: false },
        ],
        questions: [
          {
            key: "socios",
            label: "¿Cuántos socios tendrá la sociedad?",
            type: "number",
            min: 2,
            max: 50,
            includedUnits: 3,
            perUnit: { key: "honorarios", kind: "honorarios", label: "Honorarios profesionales", amount: Q(400), taxable: true },
            customQuoteAbove: 10,
          },
          {
            key: "socios_extranjeros",
            label: "¿Algún socio es extranjero o una empresa del exterior?",
            help: "Requiere revisar documentos del extranjero, por eso lo cotiza un abogado.",
            type: "boolean",
            whenYes: { customQuote: true },
          },
          {
            key: "administracion",
            label: "¿Cómo se administrará la sociedad?",
            type: "select",
            options: [
              { value: "administrador_unico", label: "Administrador único" },
              { value: "consejo", label: "Consejo de administración", add: [hon(1000)] },
            ],
          },
          {
            key: "urgente",
            label: "¿Necesitas trámite prioritario?",
            type: "boolean",
            required: false,
            whenYes: { add: [hon(1500, "Recargo por trámite prioritario")].map((l) => ({ ...l, key: "prioritario" })) },
          },
        ],
      }),
      requiresNotary: true,
      requiresRegistry: true,
      terms: "Precio indicativo sujeto a revisión del abogado. Las tasas de terceros se cobran al costo.",
      sortOrder: 1,
    },
    {
      slug: "modificacion-escritura-social",
      jurisdictionCode: "GT",
      categoryId: empresas.id,
      name: "Modificación de escritura social",
      summary: "Cambia nombre, domicilio, objeto o capital de tu sociedad.",
      description: "Preparamos la resolución, la escritura de modificación y gestionamos su inscripción.",
      scope: ["Revisión de la escritura vigente", "Redacción de acta y escritura de modificación", "Gestión registral"],
      excluded: ["Reestructuraciones complejas o fusiones"],
      deliverables: ["Acta de asamblea", "Escritura de modificación", "Constancia de inscripción"],
      requirements: ["Escritura constitutiva y modificaciones previas", "Nombramiento vigente del representante legal"],
      estimatedTime: "2 a 5 semanas",
      pricingType: "variable",
      pricing: pricing({
        type: "variable",
        base: [
          hon(3500),
          { key: "registro", kind: "tasa_gubernamental", label: "Tasas registrales (estimado)", amount: Q(800), taxable: false },
        ],
        questions: [
          {
            key: "tipo_cambio",
            label: "¿Qué quieres modificar?",
            type: "select",
            options: [
              { value: "domicilio", label: "Domicilio" },
              { value: "nombre", label: "Denominación o nombre", add: [hon(500)] },
              { value: "objeto", label: "Objeto social", add: [hon(500)] },
              { value: "capital", label: "Aumento o reducción de capital", add: [hon(1500)] },
              { value: "varios", label: "Varios cambios o reestructuración", customQuote: true },
            ],
          },
        ],
      }),
      requiresNotary: true,
      requiresRegistry: true,
      sortOrder: 2,
    },
    {
      slug: "pagare",
      jurisdictionCode: "GT",
      categoryId: contratos.id,
      name: "Pagaré",
      summary: "Documenta un préstamo o deuda con un título de crédito bien redactado.",
      description: "Redactamos el pagaré con los datos de las partes y las condiciones de pago, y un abogado lo revisa antes de entregarlo.",
      scope: ["Redacción del pagaré", "Revisión por abogado", "Instrucciones de firma"],
      excluded: ["Cobro judicial", "Garantías adicionales"],
      deliverables: ["Pagaré en PDF listo para firma"],
      requirements: ["Datos de deudor y acreedor", "Monto, plazo e intereses"],
      estimatedTime: "1 a 2 días hábiles",
      pricingType: "fixed",
      pricing: pricing({ type: "fixed", base: [hon(750)] }),
      sortOrder: 1,
    },
    {
      slug: "contrato-servicios",
      jurisdictionCode: "GT",
      categoryId: contratos.id,
      name: "Contrato de prestación de servicios",
      summary: "Un contrato claro entre tu empresa y tus clientes o proveedores.",
      description: "Redactamos o revisamos el contrato según tu operación. Incluye una ronda de cambios.",
      scope: ["Entrevista breve sobre el servicio", "Redacción o revisión", "Una ronda de cambios"],
      excluded: ["Negociación con la contraparte", "Contratos internacionales"],
      deliverables: ["Contrato en Word y PDF"],
      requirements: ["Datos de las partes", "Descripción del servicio, precio y plazo"],
      estimatedTime: "3 a 5 días hábiles",
      pricingType: "variable",
      pricing: pricing({
        type: "variable",
        base: [],
        questions: [
          {
            key: "modalidad",
            label: "¿Qué necesitas?",
            type: "select",
            options: [
              { value: "revision", label: "Revisar un contrato que ya tengo", add: [hon(1200)] },
              { value: "redaccion", label: "Redactar un contrato nuevo", add: [hon(2500)] },
            ],
          },
          {
            key: "internacional",
            label: "¿La otra parte está fuera de Guatemala?",
            type: "boolean",
            whenYes: { customQuote: true },
          },
        ],
      }),
      sortOrder: 2,
    },
    {
      slug: "mandato",
      jurisdictionCode: "GT",
      categoryId: tramites.id,
      name: "Mandato o poder",
      summary: "Otorga facultades a otra persona para actuar en tu nombre.",
      description: "Redactamos el mandato según las facultades que necesitas otorgar y gestionamos su registro cuando aplica.",
      scope: ["Definición de facultades", "Redacción", "Gestión de registro si aplica"],
      excluded: ["Mandatos para uso en el extranjero (se cotizan aparte)"],
      deliverables: ["Testimonio del mandato"],
      requirements: ["Identificación del mandante y mandatario", "Facultades a otorgar"],
      estimatedTime: "1 a 3 semanas",
      pricingType: "variable",
      pricing: pricing({
        type: "variable",
        base: [hon(1500)],
        questions: [
          {
            key: "tipo",
            label: "¿Qué tipo de mandato necesitas?",
            type: "select",
            options: [
              { value: "especial", label: "Especial (para un asunto concreto)" },
              {
                value: "general",
                label: "General (amplio)",
                add: [hon(500), { key: "registro", kind: "tasa_gubernamental", label: "Tasas registrales (estimado)", amount: Q(300), taxable: false }],
              },
              { value: "extranjero", label: "Para usar en el extranjero", customQuote: true },
            ],
          },
        ],
      }),
      requiresNotary: true,
      sortOrder: 1,
    },
    {
      slug: "evaluacion-caso",
      jurisdictionCode: "GT",
      categoryId: disputas.id,
      name: "Evaluación de caso o disputa",
      summary: "Cuéntanos tu problema y un abogado evaluará tus opciones.",
      description:
        "Revisamos tu situación y documentos, verificamos que no exista conflicto de interés y te enviamos una propuesta de honorarios. No garantizamos resultados ni aceptamos casos de forma automática.",
      scope: ["Revisión de la información enviada", "Verificación de conflicto de interés", "Propuesta de honorarios"],
      excluded: ["Representación judicial hasta aceptar la propuesta"],
      deliverables: ["Evaluación preliminar", "Propuesta de honorarios"],
      requirements: ["Descripción del problema", "Nombre de la otra parte", "Documentos relevantes"],
      estimatedTime: "Respuesta inicial en 2 a 3 días hábiles",
      pricingType: "custom",
      pricing: pricing({
        type: "custom",
        indicativeNote: "Cotización personalizada",
        questions: [
          {
            key: "materia",
            label: "¿De qué se trata?",
            type: "select",
            options: [
              { value: "cobro", label: "Cobro de una deuda" },
              { value: "contractual", label: "Incumplimiento de contrato" },
              { value: "societaria", label: "Conflicto entre socios" },
              { value: "laboral", label: "Asunto laboral" },
              { value: "administrativo", label: "Asunto con el Estado" },
              { value: "otro", label: "Otro" },
            ],
          },
          {
            key: "contraparte",
            label: "¿Contra quién es la disputa?",
            help: "Nombre de la persona o empresa. Lo usamos para verificar que no tengamos conflicto de interés.",
            type: "text",
          },
          {
            key: "descripcion",
            label: "Describe brevemente el problema",
            type: "text",
            multiline: true,
          },
          {
            key: "monto",
            label: "Monto aproximado en disputa (Q)",
            type: "number",
            min: 0,
            required: false,
          },
        ],
      }),
      requiresLawyerReview: true,
      sortOrder: 1,
    },
  ]);

  console.log("Datos de ejemplo cargados.");
  await client.end();
}

main().catch(async (e) => {
  console.error(e);
  await client.end();
  process.exit(1);
});
