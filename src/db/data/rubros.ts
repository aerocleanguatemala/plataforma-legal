/**
 * Rubros del catálogo (primer nivel). Cada uno se muestra como un cuadro con ícono en /servicios
 * y tiene su propia página en /areas/[slug]. El nombre debe coincidir con la columna "rubro" del TSV.
 * El orden de este objeto es el orden en que se muestran.
 */
export type Rubro = {
  slug: string;
  description: string;
  /** Resumen por defecto de los servicios del rubro que no tienen ficha detallada. */
  summary: string;
  /** Asuntos contenciosos: se pide la contraparte (revisión de conflictos) y se avisa a la firma. */
  litigation?: boolean;
};

export const RUBROS: Record<string, Rubro> = {
  "Corporativo y societario": {
    slug: "corporativo",
    description: "Todo sobre tu sociedad: constitución, asambleas, acciones, representantes y trámites en el Registro Mercantil.",
    summary: "Lo preparamos y gestionamos de principio a fin, con revisión de abogado.",
  },
  "Corporativo transaccional": {
    slug: "transaccional",
    description: "Compras e inversiones: cartas de intención, due diligence, compraventa de acciones y alianzas.",
    summary: "Un abogado revisa la operación y te envía una propuesta a la medida.",
  },
  "Contratos mercantiles": {
    slug: "contratos-mercantiles",
    description: "Los contratos entre empresas (Código de Comercio): compraventa, suministro, distribución, agencia, franquicia, transporte, tecnología, pagarés y más.",
    summary: "Redactado a la medida de tu operación y revisado por un abogado.",
  },
  "Contratos civiles y familia": {
    slug: "contratos-civiles",
    description: "Los contratos entre personas (Código Civil): inmuebles, vehículos, obras y servicios, mandatos, testamentos, donaciones y capitulaciones.",
    summary: "Redactado a la medida de tu caso y revisado por un abogado.",
  },
  Laboral: {
    slug: "laboral",
    description: "Contratos de trabajo, reglamento interior, llamadas de atención, despidos e inscripción en el IGSS.",
    summary: "Lo preparamos con base en tu operación y la ley laboral vigente.",
  },
  "Marcas y propiedad intelectual": {
    slug: "propiedad-intelectual",
    description: "Registra, renueva y vigila tu marca. Derechos de autor y patentes.",
    summary: "Nos encargamos del trámite y te avisamos en cada paso.",
  },
  "Resolución de conflictos": {
    slug: "resolucion-de-conflictos",
    description: "Litigio civil, mercantil, penal, administrativo, constitucional, laboral y fiscal, además de arbitraje y mediación.",
    summary: "Un abogado evalúa tu caso y te envía una propuesta de honorarios.",
    litigation: true,
  },
  "Bancario y financiero": {
    slug: "bancario",
    description: "Préstamos y créditos, hipotecas, prendas, fianzas, leasing, factoraje, fideicomisos, cartas de crédito y arreglos de deudas.",
    summary: "Documentamos el crédito o la deuda con sus garantías.",
  },
  "Notarial": {
    slug: "notarial",
    description: "Legalizaciones de firmas y copias, actas notariales, declaraciones juradas, protocolizaciones y apostillas.",
    summary: "Lo preparamos y un notario lo autoriza.",
  },
};

/** Rubros que ya no existen pero pueden quedar en datos antiguos (se tratan como contenciosos). */
const LEGACY_LITIGATION = ["litigio", "administrativo"];

/** Slugs de los rubros contenciosos (revisión de conflictos, aviso especial a la firma, métricas). */
export const LITIGATION_RUBRO_SLUGS = Object.values(RUBROS)
  .filter((r) => r.litigation)
  .map((r) => r.slug)
  .concat(LEGACY_LITIGATION);

export const isLitigationCategory = (slug: string | null | undefined) => !!slug && LITIGATION_RUBRO_SLUGS.includes(slug);

/**
 * Servicios de otra área que también se muestran en un área (sin moverlos de su lugar).
 * P. ej. en Bancario se ven los cobros y ejecuciones, que se llevan como litigio en Resolución de conflictos.
 */
export const RELATED_SERVICES: Record<string, { title: string; note: string; slugs: string[] }> = {
  bancario: {
    title: "Cobros y ejecuciones de deudas",
    note: "Se llevan desde Resolución de conflictos, con revisión de conflicto de intereses.",
    slugs: [
      "carta-de-abogado-requerimiento-o-respuesta",
      "cobro-extrajudicial",
      "cobro-judicial-juicio-ejecutivo",
      "ejecucion-de-garantia-en-la-via-de-apremio-hipoteca-o-prenda",
    ],
  },
};
