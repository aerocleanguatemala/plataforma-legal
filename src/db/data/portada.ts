/**
 * Servicios de la portada: uno por pantalla, con su foto (public/fotos, lista de origen en public/fotos/ORIGEN.md).
 * `destacados` son los servicios más pedidos que se nombran ahí; el resto se ve, descrito, en la página del área.
 * Los nombres salen del catálogo: aquí solo van los slugs.
 */
export type Capitulo = {
  foto: string;
  alt: string;
  titulo: string;
  texto: string;
  area: string;
  /** Tema dentro del área (slug completo); sin tema, enlaza a toda el área. */
  tema?: string;
  destacados: string[];
};

export const CAPITULOS: Capitulo[] = [
  {
    foto: "sociedades",
    alt: "Sala de juntas con vista a la ciudad",
    titulo: "Sociedades",
    texto: "Todo sobre tu sociedad: constitución, asambleas, acciones, representantes y trámites en el Registro Mercantil.",
    area: "corporativo",
    destacados: ["constitucion-de-sociedad-anonima", "acta-de-asamblea-de-accionistas", "nombramiento-o-remocion-de-representante-legal", "aumento-de-capital"],
  },
  {
    foto: "litigio",
    alt: "Un hombre de traje, de espaldas, frente a quienes lo escuchan",
    titulo: "Litigio",
    texto: "Litigio civil, mercantil, penal, administrativo, constitucional, laboral y fiscal, además de arbitraje y mediación.",
    area: "resolucion-de-conflictos",
    destacados: ["evaluacion-inicial-de-caso", "cobro-judicial-juicio-ejecutivo", "litigio-laboral", "negociacion-y-mediacion"],
  },
  {
    foto: "inmobiliario",
    alt: "Edificio de apartamentos al atardecer",
    titulo: "Inmobiliario",
    texto: "Compraventa, promesa de compraventa, arrendamiento y propiedad horizontal.",
    area: "contratos-civiles",
    tema: "contratos-civiles-inmuebles",
    destacados: ["compraventa-de-inmueble", "promesa-de-compraventa-de-inmueble", "contrato-de-arrendamiento-local-oficina-o-vivienda", "desmembracion-o-unificacion-de-finca"],
  },
  {
    foto: "contratos",
    alt: "Dos personas firman documentos en una mesa",
    titulo: "Contratos mercantiles",
    texto: "Los contratos entre empresas: compraventa, suministro, distribución, agencia, franquicia, transporte, tecnología, pagarés y más.",
    area: "contratos-mercantiles",
    destacados: ["compraventa-mercantil", "contrato-de-distribucion", "acuerdo-de-confidencialidad", "pagare"],
  },
  {
    foto: "marcas",
    alt: "Una persona dibuja el logo de una marca en una tableta",
    titulo: "Marcas y propiedad intelectual",
    texto: "Registra, renueva y vigila tu marca. Derechos de autor y patentes.",
    area: "propiedad-intelectual",
    destacados: ["busqueda-de-antecedentes-de-marca", "registro-de-marca", "renovacion-de-marca", "registro-de-derechos-de-autor-obras-y-software"],
  },
  {
    foto: "laboral",
    alt: "Trabajador con casco en un taller",
    titulo: "Laboral",
    texto: "Contratos de trabajo, reglamento interior, llamadas de atención, despidos e inscripción en el IGSS.",
    area: "laboral",
    destacados: ["contrato-individual-de-trabajo", "reglamento-interior-de-trabajo", "finiquito-laboral", "inscripcion-patronal-en-el-igss"],
  },
  {
    foto: "familia",
    alt: "Familia frente al mar al atardecer",
    titulo: "Familia y herencias",
    texto: "Testamentos, donaciones y capitulaciones.",
    area: "contratos-civiles",
    tema: "contratos-civiles-familia-y-herencias",
    destacados: ["testamento", "matrimonio-civil-ante-notario", "divorcio-voluntario-mutuo-acuerdo", "donacion"],
  },
];

/** Foto de cada área del catálogo (cuadros de /servicios y encabezados). */
const FOTO_AREA: Record<string, string> = {
  corporativo: "sociedades",
  transaccional: "transaccional",
  "contratos-mercantiles": "contratos",
  "contratos-civiles": "inmobiliario",
  laboral: "laboral",
  "propiedad-intelectual": "marcas",
  "resolucion-de-conflictos": "litigio",
  bancario: "bancario",
  notarial: "notarial",
};

export const fotoDe = (area: string, tema?: string) => (tema === "contratos-civiles-familia-y-herencias" ? "familia" : (FOTO_AREA[area] ?? "portada"));
