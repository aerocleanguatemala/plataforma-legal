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
    description: "Crea tu empresa, haz cambios, mantenla en regla y ordena a tus socios.",
    summary: "Lo preparamos y gestionamos de principio a fin, con revisión de abogado.",
  },
  "Contratos civiles": {
    slug: "contratos-civiles",
    description: "Servicios profesionales, obra, finiquitos, contratos de trabajo y revisión de contratos.",
    summary: "Redactado a la medida de tu caso y revisado por un abogado.",
  },
  "Contratos mercantiles": {
    slug: "contratos-mercantiles",
    description: "Suministro, distribución, franquicia, transporte y otros contratos de tu negocio.",
    summary: "Redactado a la medida de tu operación y revisado por un abogado.",
  },
  "Derecho inmobiliario": {
    slug: "inmobiliario",
    description: "Compra, venta, promesas y arrendamientos de inmuebles.",
    summary: "Revisamos el inmueble y preparamos el contrato con su escritura.",
  },
  "Bancario y financiero": {
    slug: "bancario",
    description: "Préstamos, garantías, pagarés, letras de cambio y arreglos de deudas.",
    summary: "Documentamos el crédito o la deuda con sus garantías.",
  },
  "Notarial y general": {
    slug: "notarial",
    description: "Legalizaciones, declaraciones juradas, confidencialidad, mandatos y consultas.",
    summary: "Lo preparamos y un notario lo autoriza.",
  },
  "Marcas y propiedad intelectual": {
    slug: "propiedad-intelectual",
    description: "Registra, renueva y vigila tu marca. Derechos de autor y patentes.",
    summary: "Nos encargamos del trámite y te avisamos en cada paso.",
  },
  Litigio: {
    slug: "litigio",
    description: "Cobros, juicios civiles, laborales y penales, amparos, casación y arbitraje.",
    summary: "Un abogado evalúa tu caso y te envía una propuesta de honorarios.",
    litigation: true,
  },
  "Administrativo y tributario": {
    slug: "administrativo",
    description: "Defensa ante la SAT y el gobierno: revocatoria, reposición, contencioso y casación.",
    summary: "Un abogado revisa la resolución y los plazos, y te envía una propuesta.",
    litigation: true,
  },
};

/** Slugs de los rubros contenciosos (revisión de conflictos, aviso especial a la firma, métricas). */
export const LITIGATION_RUBRO_SLUGS = Object.values(RUBROS)
  .filter((r) => r.litigation)
  .map((r) => r.slug);

export const isLitigationCategory = (slug: string | null | undefined) => !!slug && LITIGATION_RUBRO_SLUGS.includes(slug);
