/**
 * Costos oficiales por servicio: lo que se paga al Estado o a una institución, aparte de los honorarios.
 * Cada línea cita su fuente. `confirmar` = el monto no se encontró en una fuente oficial vigente o depende
 * de un detalle que el fundador debe validar. BORRADOR (13 dic 2026): revisar con la firma antes de publicar.
 */

export type CostSource = { label: string; url?: string };

export const COST_SOURCES = {
  rmTramites: {
    label: "Registro Mercantil, guía de trámites y aranceles",
    url: "https://principal.registromercantil.gob.gt/wp-content/uploads/2024/01/Tramites_Registro_Mercantil.pdf",
  },
  rmSociedades: {
    label: "Registro Mercantil, inscripción de sociedades mercantiles",
    url: "https://principal.registromercantil.gob.gt/wp-content/uploads/Tramites/18%20INSCRIPCION%20SOCIEDADES%20MERCANTILES.pdf",
  },
  rmEmprendimiento: {
    label: "Registro Mercantil, sociedades de emprendimiento",
    url: "https://principal.registromercantil.gob.gt/wp-content/uploads/2024/01/34-REQUISITOS-INSCRIPCION-DE-SOCIEDADES-EMPRENDIMIENTO.pdf",
  },
  rmArancel: { label: "Arancel del Registro Mercantil (Acuerdo Gubernativo 207-93)" },
  timbres: { label: "Ley del Impuesto de Timbres Fiscales y de Papel Sellado Especial para Protocolos (Decreto 37-92), arts. 4 a 6" },
  notarial: { label: "Ley del Timbre Forense y Timbre Notarial (Decreto 82-96), art. 3" },
  rgp: { label: "Arancel General para los Registros de la Propiedad (Acuerdo Gubernativo 325-2005)", url: "https://faolex.fao.org/docs/pdf/gua207082.pdf" },
  rpi: { label: "Registro de la Propiedad Intelectual, guía del usuario", url: "https://boletin.rpi.gob.gt/PortalRPI/sites/default/files/guiadelusuario.pdf" },
  iva: { label: "Ley del IVA (Decreto 27-92)" },
  firma: { label: "Dato de la firma" },
} satisfies Record<string, CostSource>;

export type SourceKey = keyof typeof COST_SOURCES;

export type CostLine = {
  concepto: string;
  monto: string;
  /** A quién se le paga. */
  paga: string;
  fuente: SourceKey;
  confirmar?: boolean;
};

export type ServiceCosts = { lineas: CostLine[]; nota?: string };

// ---- Bloques que se repiten ----

const ESTADO = "Estado (timbres fiscales)";
const COLEGIO = "Colegio de Abogados (timbre notarial)";
const RM = "Registro Mercantil";
const RGP = "Registro General de la Propiedad";
const RPI = "Registro de la Propiedad Intelectual";

/** Escritura pública: papel de protocolo, timbre notarial y timbres del testimonio. */
function escritura(valor: "determinado" | "indeterminado"): CostLine[] {
  return [
    { concepto: "Papel sellado especial para protocolo", monto: "Q 10 por hoja", paga: ESTADO, fuente: "timbres" },
    {
      concepto: "Timbre notarial de la escritura",
      monto: valor === "determinado" ? "2 por millar del valor (mínimo Q 1, máximo Q 300)" : "Q 10",
      paga: COLEGIO,
      fuente: "notarial",
    },
    { concepto: "Timbres fiscales de la copia (testimonio)", monto: "Q 0.50 por hoja", paga: ESTADO, fuente: "timbres" },
  ];
}

const testimonioSociedad: CostLine = {
  concepto: "Timbre fiscal del testimonio (primera hoja)",
  monto: "Q 250",
  paga: ESTADO,
  fuente: "timbres",
};

const legalizacionFirmas: CostLine[] = [
  { concepto: "Timbre notarial del acta de legalización", monto: "Q 10", paga: COLEGIO, fuente: "notarial" },
  { concepto: "Timbre fiscal del acta de legalización", monto: "Q 5", paga: ESTADO, fuente: "timbres" },
];

const actaNotarial: CostLine[] = [
  { concepto: "Timbre notarial del acta", monto: "Q 10", paga: COLEGIO, fuente: "notarial" },
  { concepto: "Timbres fiscales del acta", monto: "Q 0.50 por hoja", paga: ESTADO, fuente: "timbres" },
];

const nombramiento: CostLine[] = [
  { concepto: "Inscripción del nombramiento", monto: "Q 150", paga: RM, fuente: "rmTramites" },
  { concepto: "Timbre fiscal del nombramiento", monto: "Q 100", paga: ESTADO, fuente: "timbres" },
  { concepto: "Timbre notarial del acta de nombramiento", monto: "Q 10", paga: COLEGIO, fuente: "notarial" },
];

const impuestoContrato: CostLine = {
  concepto: "Impuesto de timbres fiscales",
  monto: "3 % del valor del contrato, si la operación no paga IVA",
  paga: ESTADO,
  fuente: "timbres",
  confirmar: true,
};

/** Contrato privado con firmas legalizadas (lo más común en contratos simples). */
const contratoPrivado = (): ServiceCosts => ({
  lineas: [...legalizacionFirmas, impuestoContrato],
  nota: "Si el contrato se hace en escritura pública, se suman el papel de protocolo y el timbre notarial de la escritura.",
});

const modificacionSociedad = (): CostLine[] => [
  ...escritura("indeterminado"),
  testimonioSociedad,
  { concepto: "Inscripción de la modificación, edicto y publicación", monto: "Q 530", paga: RM, fuente: "rmTramites" },
];

const litigio: ServiceCosts = {
  lineas: [
    { concepto: "Timbre forense de cada escrito que firma el abogado", monto: "Q 1 por hoja", paga: COLEGIO, fuente: "notarial" },
  ],
  nota: "Según el caso puede haber publicaciones, peritajes, certificaciones o gastos de notificación. Te los detallamos antes de hacerlos.",
};

const marca = (): CostLine[] => [
  { concepto: "Solicitud de registro (por cada clase)", monto: "Q 110 + Q 5 del formulario", paga: RPI, fuente: "rpi", confirmar: true },
  { concepto: "Publicación del edicto en el Diario Oficial (3 veces)", monto: "Q 200 a Q 1,000, según el largo", paga: "Diario de Centro América", fuente: "rpi", confirmar: true },
  { concepto: "Inscripción final y título", monto: "Q 90", paga: RPI, fuente: "rpi", confirmar: true },
];

const porConfirmar = (concepto: string, paga: string, fuente: SourceKey): CostLine => ({
  concepto,
  monto: "Por confirmar",
  paga,
  fuente,
  confirmar: true,
});

const sinCostos = (nota: string): ServiceCosts => ({ lineas: [], nota });

const POR_CONFIRMAR = sinCostos("Los costos oficiales te los confirma el abogado en el primer contacto, según tu caso (confirmar).");

// ---- Por servicio ----

const constitucion = (): ServiceCosts => ({
  lineas: [
    ...escritura("indeterminado"),
    testimonioSociedad,
    {
      concepto: "Arancel por capital autorizado",
      monto: "Sin costo hasta Q 499,999.99. Desde Q 500,000: 8.5 por millar, máximo Q 40,000",
      paga: RM,
      fuente: "rmSociedades",
    },
    { concepto: "Emisión y publicación del edicto", monto: "Q 30 + Q 200", paga: RM, fuente: "rmSociedades" },
    { concepto: "Timbre fiscal de la patente de sociedad", monto: "Q 200", paga: ESTADO, fuente: "timbres" },
    { concepto: "Inscripción del nombramiento del administrador", monto: "Q 150", paga: RM, fuente: "rmSociedades", confirmar: true },
    { concepto: "Timbre fiscal del nombramiento", monto: "Q 100", paga: ESTADO, fuente: "timbres" },
    { concepto: "Inscripción de la empresa y su patente (si la sociedad la registra)", monto: "Q 100 + timbre de Q 50", paga: RM, fuente: "rmSociedades", confirmar: true },
  ],
  nota: "Los libros de actas y de accionistas se autorizan aparte (ver Autorización y registro de libros corporativos).",
});

export const SERVICE_COSTS: Record<string, ServiceCosts> = {
  // Corporativo
  "constitucion-de-sociedad-anonima": constitucion(),
  "constitucion-de-sociedad-de-responsabilidad-limitada": constitucion(),
  "constitucion-de-sociedad-emergente-o-de-emprendimiento": {
    lineas: [porConfirmar("Inscripción en el portal electrónico del Registro Mercantil", RM, "rmEmprendimiento")],
    nota: "No lleva escritura pública. Cada accionista necesita firma electrónica avanzada, que tiene su propio costo.",
  },
  "consulta-y-reserva-de-nombre-de-empresa-o-sociedad": { lineas: [porConfirmar("Búsqueda o reserva del nombre", RM, "rmTramites")] },
  "inscripcion-de-sucursal-de-sociedad-extranjera": {
    lineas: [
      { concepto: "Inscripción por plazo indefinido", monto: "Q 1,500 + 8.5 por millar del capital asignado + Q 150", paga: RM, fuente: "rmTramites" },
      { concepto: "Edicto y publicación", monto: "Q 230", paga: RM, fuente: "rmTramites" },
      { concepto: "Si es temporal (en lugar de lo anterior)", monto: "Q 1,992.50", paga: RM, fuente: "rmTramites" },
    ],
    nota: "Aparte: apostilla y traducción de los documentos del extranjero.",
  },
  "acta-de-asamblea-de-accionistas": {
    lineas: [{ concepto: "Inscripción, solo si es una asamblea extraordinaria", monto: "Q 150", paga: RM, fuente: "rmTramites" }],
    nota: "Una asamblea ordinaria se asienta en el libro de actas y no se inscribe.",
  },
  "resoluciones-del-organo-de-administracion": sinCostos("Se asientan en el libro de actas; no se pagan costos oficiales."),
  "certificacion-de-punto-de-acta": sinCostos("La certificación notarial no paga costos oficiales; si se inscribe en un registro, se paga la inscripción aparte (confirmar)."),
  "mantenimiento-corporativo-anual-asamblea-anual-actas-nombramientos": sinCostos("Depende de lo que haya que inscribir ese año (por ejemplo, un nombramiento: Q 260 en total)."),
  "nombramiento-o-remocion-de-representante-legal": { lineas: nombramiento },
  "inscripcion-de-auxiliar-de-comercio-gerente-factor-agente": {
    lineas: [
      { concepto: "Inscripción del gerente, factor o agente", monto: "Q 150", paga: RM, fuente: "rmTramites" },
      { concepto: "Si sustituye a otro: inscribir al nuevo y cancelar al anterior", monto: "Q 300", paga: RM, fuente: "rmTramites" },
      { concepto: "Timbre fiscal del nombramiento", monto: "Q 100", paga: ESTADO, fuente: "timbres" },
    ],
  },
  "mandato-especial": {
    lineas: [
      ...escritura("indeterminado"),
      { concepto: "Timbre fiscal del poder especial (primera hoja del testimonio)", monto: "Q 2", paga: ESTADO, fuente: "timbres" },
      { concepto: "Inscripción en el Registro Mercantil, si se otorga para una empresa", monto: "Q 150", paga: RM, fuente: "rmTramites" },
      porConfirmar("Registro en el Archivo General de Protocolos", "Archivo General de Protocolos", "firma"),
    ],
  },
  "mandato-general-o-judicial-con-representacion": {
    lineas: [
      ...escritura("indeterminado"),
      { concepto: "Timbre fiscal del poder general (primera hoja del testimonio)", monto: "Q 10", paga: ESTADO, fuente: "timbres" },
      { concepto: "Inscripción en el Registro Mercantil", monto: "Q 150", paga: RM, fuente: "rmTramites" },
      porConfirmar("Registro en el Archivo General de Protocolos", "Archivo General de Protocolos", "firma"),
    ],
  },
  "revocatoria-de-mandato": {
    lineas: [...escritura("indeterminado"), { concepto: "Cancelación del mandato inscrito", monto: "Q 150", paga: RM, fuente: "rmTramites" }],
  },
  "transmision-de-acciones": {
    lineas: [{ ...impuestoContrato, concepto: "Impuesto de timbres fiscales sobre la venta de acciones", monto: "Según el valor; un abogado confirma si aplica" }],
    nota: "Desde el Decreto 15-2026 hay que avisar al Registro Mercantil el cambio de accionistas.",
  },
  "emision-de-titulos-de-acciones": {
    lineas: [{ concepto: "Aviso de emisión de acciones", monto: "Q 200", paga: RM, fuente: "rmTramites" }],
  },
  "aumento-de-capital": {
    lineas: [
      ...escritura("indeterminado"),
      testimonioSociedad,
      { concepto: "Inscripción, edicto y publicación", monto: "Q 530", paga: RM, fuente: "rmTramites" },
      { concepto: "Arancel sobre el capital ampliado", monto: "8.5 por millar, máximo Q 40,000", paga: RM, fuente: "rmTramites", confirmar: true },
    ],
    nota: "Si el aumento se paga con un inmueble, los gastos de inscripción en el Registro General de la Propiedad no están incluidos y se pagan aparte.",
  },
  "aportacion-de-bienes-a-una-sociedad": {
    lineas: [porConfirmar("Anotación de la aportación en el Registro Mercantil", RM, "rmTramites")],
    nota: "No incluye los gastos de inscripción en el Registro General de la Propiedad cuando se aporta un inmueble (ni el traspaso de un vehículo): se pagan aparte, al costo.",
  },
  "reduccion-de-capital": {
    lineas: [...escritura("indeterminado"), testimonioSociedad, { concepto: "Inscripción de la reducción", monto: "Q 1,730", paga: RM, fuente: "rmTramites" }],
  },
  "acuerdo-de-accionistas": sinCostos("Es un contrato privado entre accionistas. Si se inscribe un pacto de voto, el Registro Mercantil cobra Q 150."),
  "actualizacion-de-datos-de-accionistas": { lineas: [porConfirmar("Aviso de cambio de accionistas (Decreto 15-2026)", RM, "firma")] },
  "modificacion-de-escritura-social-cambio-general": { lineas: modificacionSociedad() },
  "cambio-de-domicilio-o-direccion": {
    lineas: [...modificacionSociedad(), { concepto: "Modificación de la patente", monto: "Q 150", paga: RM, fuente: "rmTramites" }],
    nota: "Si es una empresa individual, el cambio cuesta Q 280 en el Registro Mercantil y no lleva escritura.",
  },
  "cambio-de-denominacion-o-razon-social": {
    lineas: [...modificacionSociedad(), { concepto: "Modificación de la patente", monto: "Q 150", paga: RM, fuente: "rmTramites" }],
  },
  "ampliacion-o-cambio-de-objeto-social": { lineas: modificacionSociedad() },
  "obligaciones-anuales-ante-el-registro-mercantil": sinCostos("Depende de lo que haya que presentar o inscribir; te lo detallamos en la cotización."),
  "autorizacion-y-registro-de-libros-corporativos": {
    lineas: [
      { concepto: "Autorización de libros de la sociedad", monto: "Q 0.20 por hoja", paga: RM, fuente: "rmSociedades" },
      { concepto: "Timbres fiscales de libros y hojas de actas", monto: "Q 0.50 por hoja", paga: ESTADO, fuente: "timbres", confirmar: true },
    ],
  },
  "reposicion-de-libros-extraviados": {
    lineas: [porConfirmar("Autorización de los libros nuevos", `${RM} y SAT`, "firma")],
    nota: "El procedimiento de reposición lo valida la firma.",
  },
  "certificaciones-y-constancias-registrales": {
    lineas: [{ concepto: "Certificación del Registro Mercantil", monto: "Q 15 + Q 1 por hoja", paga: RM, fuente: "rmArancel", confirmar: true }],
    nota: "En el Registro de la Propiedad la certificación cuesta Q 50 hasta 10 hojas y Q 5 por cada hoja extra.",
  },
  "modificacion-de-patente-de-comercio": {
    lineas: [{ concepto: "Modificación de la patente (sociedad o empresa)", monto: "Q 150", paga: RM, fuente: "rmTramites" }],
  },
  "reposicion-de-patente-de-comercio": {
    lineas: [
      { concepto: "Reposición de la patente (sociedad o empresa)", monto: "Q 150", paga: RM, fuente: "rmTramites" },
      { concepto: "Timbre fiscal de la patente", monto: "Q 200 sociedad / Q 50 empresa", paga: ESTADO, fuente: "timbres", confirmar: true },
    ],
  },
  "gestion-de-tramites-ante-registros": sinCostos("Depende del trámite; te detallamos cada pago antes de hacerlo."),
  "inscripcion-de-comerciante-individual-y-empresa": {
    lineas: [
      { concepto: "Inscripción del comerciante individual", monto: "Q 100", paga: RM, fuente: "rmTramites" },
      { concepto: "Inscripción de la empresa", monto: "Q 100", paga: RM, fuente: "rmTramites" },
      { concepto: "Timbre fiscal de la patente de empresa", monto: "Q 50", paga: ESTADO, fuente: "timbres" },
    ],
  },
  "modificacion-o-traspaso-de-empresa-mercantil": {
    lineas: [
      { concepto: "Modificación de la empresa", monto: "Q 280", paga: RM, fuente: "rmTramites" },
      { concepto: "Traspaso de la empresa a otro dueño", monto: "Q 760", paga: RM, fuente: "rmTramites" },
    ],
  },
  "cancelacion-de-empresa-o-comerciante-individual": {
    lineas: [{ concepto: "Clausura de la empresa", monto: "Q 280", paga: RM, fuente: "rmTramites" }],
  },
  "inscripcion-o-actualizacion-ante-sat-nit-rtu": sinCostos("La SAT no cobra por inscribirte ni por actualizar tus datos (por confirmar)."),
  "cambio-de-domicilio-fiscal": sinCostos("La SAT no cobra por este trámite (por confirmar)."),
  "habilitacion-de-libros-contables-en-la-sat": {
    lineas: [{ concepto: "Timbres fiscales de las hojas", monto: "Q 0.50 por hoja", paga: ESTADO, fuente: "timbres", confirmar: true }],
  },
  "fusion-escision-o-transformacion": {
    lineas: [
      ...escritura("indeterminado"),
      testimonioSociedad,
      { concepto: "Inscripción de la fusión", monto: "Q 1,730", paga: RM, fuente: "rmTramites" },
      { concepto: "Inscripción de la transformación", monto: "Q 1,740", paga: RM, fuente: "rmTramites" },
    ],
  },
  "disolucion-y-liquidacion": {
    lineas: [
      ...escritura("indeterminado"),
      testimonioSociedad,
      { concepto: "Inscripción de la disolución", monto: "Q 2,170", paga: RM, fuente: "rmTramites" },
      { concepto: "Inscripción de los liquidadores, edicto y 3 publicaciones", monto: "Q 480", paga: RM, fuente: "rmTramites" },
    ],
    nota: "Antes de cerrar hay que estar al día con la SAT.",
  },

  // Transaccional
  "carta-de-intencion-loi-o-term-sheet": sinCostos("Es un documento privado; no tiene costos oficiales."),
  "due-diligence-legal-revision-antes-de-comprar-o-invertir": sinCostos("Solo las certificaciones registrales que haya que pedir (desde Q 15 en el Registro Mercantil y Q 50 en el de la Propiedad)."),
  "contrato-de-compraventa-de-acciones-o-de-una-empresa": {
    lineas: [{ ...impuestoContrato, monto: "Según el valor; un abogado confirma si aplica" }],
    nota: "Si se vende una empresa mercantil, su traspaso cuesta Q 760 en el Registro Mercantil.",
  },
  "estructura-de-inversion-para-emprendimientos": sinCostos("Depende de la estructura; te lo detallamos en la propuesta."),
  "joint-venture-o-alianza-estrategica": sinCostos("Si se crea una sociedad nueva, aplican los costos de constitución."),
  "acompanamiento-legal-en-negociaciones": sinCostos("No tiene costos oficiales."),
  "diagnostico-legal-de-la-empresa": sinCostos("Solo las certificaciones que haya que pedir."),
  "consulta-legal-por-hora": sinCostos("No tiene costos oficiales."),

  // Contratos mercantiles
  "compraventa-mercantil": contratoPrivado(),
  "contrato-de-suministro": contratoPrivado(),
  "contrato-de-consignacion": contratoPrivado(),
  "contrato-de-distribucion": {
    ...contratoPrivado(),
    nota: "Si el distribuidor se inscribe como agente o distribuidor en el Registro Mercantil, son Q 150.",
  },
  "contrato-de-franquicia": contratoPrivado(),
  "contrato-de-transporte": contratoPrivado(),
  "acuerdo-de-confidencialidad": { lineas: legalizacionFirmas, nota: "Solo si se legalizan las firmas." },
  pagare: { lineas: legalizacionFirmas, nota: "El pagaré no se inscribe en el Registro Mercantil ni en ningún otro registro. Solo hay costo oficial si se legalizan las firmas." },
  "letra-de-cambio": sinCostos("No se inscribe en ningún registro y no tiene costos oficiales."),
  "otro-contrato-mercantil": contratoPrivado(),

  // Civiles e inmuebles
  "promesa-de-compraventa-de-inmueble": {
    lineas: [
      ...escritura("determinado"),
      { concepto: "Timbre fiscal de la promesa", monto: "Q 50", paga: ESTADO, fuente: "timbres" },
      { concepto: "Anotación de la promesa (si se inscribe)", monto: "Q 250", paga: RGP, fuente: "rgp" },
    ],
  },
  "compraventa-de-inmueble": {
    lineas: [
      ...escritura("determinado"),
      { concepto: "IVA, si es la primera venta (inmueble nuevo)", monto: "12 % del precio", paga: "SAT", fuente: "iva" },
      { concepto: "Impuesto de timbres fiscales, si es reventa", monto: "3 % del valor", paga: ESTADO, fuente: "timbres" },
      { concepto: "Inscripción de la compraventa", monto: "Q 160 + Q 1.50 por cada millar arriba de Q 10,000", paga: RGP, fuente: "rgp" },
    ],
  },
  "desmembracion-o-unificacion-de-finca": {
    lineas: [
      ...escritura("indeterminado"),
      { concepto: "Inscripción de cada finca nueva o desmembrada", monto: "Q 50 por finca + la inscripción según su valor", paga: RGP, fuente: "rgp" },
      porConfirmar("Licencia o visto bueno municipal y plano", "Municipalidad", "firma"),
    ],
  },
  "contrato-de-arrendamiento-local-oficina-o-vivienda": contratoPrivado(),
  "contrato-de-obra": contratoPrivado(),
  "contrato-de-prestacion-de-servicios": contratoPrivado(),
  testamento: {
    lineas: [
      { concepto: "Papel sellado especial para protocolo", monto: "Q 10 por hoja", paga: ESTADO, fuente: "timbres" },
      { concepto: "Timbre notarial del testamento", monto: "Q 25", paga: COLEGIO, fuente: "notarial" },
    ],
  },
  donacion: {
    lineas: [...escritura("determinado"), porConfirmar("Impuesto sobre donaciones (según el valor y el parentesco)", "SAT", "firma")],
  },
  "transaccion-o-finiquito": contratoPrivado(),
  "otro-contrato-civil": contratoPrivado(),
  "revision-de-un-contrato-existente": sinCostos("No tiene costos oficiales."),

  // Laboral
  "contrato-individual-de-trabajo": sinCostos("No tiene costos oficiales."),
  "reglamento-interior-de-trabajo": { lineas: [porConfirmar("Aprobación del reglamento", "Ministerio de Trabajo", "firma")] },
  "acta-administrativa-laboral-llamada-de-atencion-o-sancion": sinCostos("No tiene costos oficiales."),
  "asesoria-en-terminacion-laboral-y-despidos": sinCostos("No tiene costos oficiales. Las prestaciones del trabajador se calculan aparte."),
  "inscripcion-patronal-en-el-igss": { lineas: [porConfirmar("Inscripción como patrono", "IGSS", "firma")] },

  // Propiedad intelectual
  "busqueda-de-antecedentes-de-marca": {
    lineas: [{ concepto: "Búsqueda en el registro", monto: "Q 100 denominativa / Q 200 mixta", paga: RPI, fuente: "rpi", confirmar: true }],
  },
  "registro-de-marca": { lineas: marca(), nota: "Cada clase de productos o servicios es una solicitud aparte." },
  "registro-de-nombre-comercial": { lineas: [porConfirmar("Solicitud, edicto e inscripción", RPI, "rpi")] },
  "registro-de-senal-o-expresion-de-publicidad": { lineas: [porConfirmar("Solicitud, edicto e inscripción", RPI, "rpi")] },
  "renovacion-de-marca": { lineas: [porConfirmar("Renovación por 10 años", RPI, "rpi")] },
  "oposicion-a-registro-de-marca-de-un-tercero": { lineas: [porConfirmar("Presentación de la oposición", RPI, "rpi")] },
  "traspaso-o-licencia-de-uso-de-marca": { lineas: [porConfirmar("Inscripción del traspaso o la licencia", RPI, "rpi")] },
  "vigilancia-de-marca-monitoreo-anual": sinCostos("No tiene costos oficiales."),
  "marca-colectiva-de-certificacion-o-denominacion-de-origen": { lineas: [porConfirmar("Solicitud, edicto e inscripción", RPI, "rpi")] },
  "registro-de-derechos-de-autor-obras-y-software": { lineas: [porConfirmar("Inscripción de la obra", RPI, "rpi")] },
  "patentes-y-disenos-industriales": {
    lineas: [
      { concepto: "Timbre fiscal de la patente de invención", monto: "Q 50", paga: ESTADO, fuente: "timbres" },
      porConfirmar("Solicitud, examen y anualidades", RPI, "rpi"),
    ],
  },

  // Resolución de conflictos
  "evaluacion-inicial-de-caso": sinCostos("No tiene costos oficiales."),
  "carta-de-abogado-requerimiento-o-respuesta": sinCostos("No tiene costos oficiales."),
  "negociacion-y-mediacion": sinCostos("Si se usa un centro de mediación, este cobra su propia tarifa."),
  "litigio-civil": litigio,
  "cobro-extrajudicial": sinCostos("No tiene costos oficiales."),
  "cobro-judicial-juicio-ejecutivo": litigio,
  "ejecucion-de-garantia-en-la-via-de-apremio-hipoteca-o-prenda": {
    ...litigio,
    nota: "Además: certificaciones del registro y, si hay remate, publicaciones y avalúo.",
  },
  "desocupacion-de-inmueble-inquilino-que-no-se-quiere-salir": litigio,
  "disputas-societarias": litigio,
  arbitraje: sinCostos("El centro de arbitraje y los árbitros cobran sus propias tarifas, según el monto en disputa."),
  "litigio-penal": litigio,
  "litigio-administrativo": litigio,
  "litigio-constitucional": litigio,
  "litigio-laboral": litigio,
  "litigio-fiscal": litigio,

  // Bancario
  "contrato-de-prestamo-o-mutuo-con-garantia": {
    lineas: [
      ...escritura("determinado"),
      { concepto: "Inscripción de la hipoteca, si la garantía es un inmueble", monto: "Q 160 + Q 1.50 por cada millar arriba de Q 10,000", paga: RGP, fuente: "rgp" },
      { ...impuestoContrato, concepto: "Impuesto de timbres fiscales sobre el préstamo" },
    ],
  },
  "contrato-de-prenda": {
    lineas: [...escritura("determinado"), porConfirmar("Inscripción de la garantía mobiliaria", "Registro de Garantías Mobiliarias", "firma")],
  },
  "inscripcion-de-garantia-mobiliaria": { lineas: [porConfirmar("Inscripción del formulario", "Registro de Garantías Mobiliarias", "firma")] },
  "cancelacion-o-liberacion-de-hipoteca-o-prenda": {
    lineas: [
      ...escritura("indeterminado"),
      { concepto: "Cancelación en el Registro de la Propiedad (hipoteca)", monto: "Q 160", paga: RGP, fuente: "rgp", confirmar: true },
      { concepto: "Cancelación de prenda en el Registro Mercantil", monto: "Q 150", paga: RM, fuente: "rmTramites" },
    ],
  },
  "reconocimiento-de-deuda": { lineas: [...legalizacionFirmas, impuestoContrato] },
  "convenio-de-reestructuracion-de-deuda": contratoPrivado(),
  "contrato-de-leasing-arrendamiento-financiero": contratoPrivado(),
  "contrato-de-factoraje": contratoPrivado(),
  "contrato-de-fideicomiso": { lineas: [...escritura("determinado"), impuestoContrato] },
  "cesion-de-creditos": contratoPrivado(),

  // Notarial
  "legalizacion-de-documentos-copias": {
    lineas: [
      { concepto: "Timbre notarial de la legalización", monto: "Q 10", paga: COLEGIO, fuente: "notarial" },
      { concepto: "Timbre fiscal del acta de legalización", monto: "Q 5", paga: ESTADO, fuente: "timbres" },
    ],
  },
  "legalizacion-de-firmas-y-actas-notariales-simples": { lineas: legalizacionFirmas },
  "acta-notarial-de-hechos-presencia-notificacion-o-sobrevivencia": { lineas: actaNotarial },
  "declaracion-jurada": { lineas: actaNotarial },
  "protocolizacion-de-documentos-del-extranjero": {
    lineas: escritura("indeterminado"),
    nota: "Aparte: apostilla del país de origen y traducción jurada, si el documento no está en español.",
  },
  "apostilla-de-documentos": { lineas: [porConfirmar("Apostilla por documento", "Ministerio de Relaciones Exteriores", "firma")] },
  // ---- 13 dic (noche): contratos por área y litigio mercantil. BORRADOR por validar con la firma. ----
  "contrato-de-agencia-o-representacion-comercial": contratoPrivado(),
  "contrato-de-deposito-mercantil-o-almacenaje": contratoPrivado(),
  "contrato-de-desarrollo-de-software-o-servicios-tecnologicos": contratoPrivado(),
  "terminos-y-condiciones-para-venta-en-linea": sinCostos("No tiene costos oficiales: es un documento para tu sitio web o tu tienda en línea."),
  "contrato-de-participacion-cuentas-en-participacion": contratoPrivado(),
  "permuta-de-inmueble": {
    lineas: [
      ...escritura("determinado"),
      { ...impuestoContrato, concepto: "Impuesto de timbres fiscales sobre cada inmueble" },
      { concepto: "Inscripción en el registro de cada inmueble", monto: "Q 160 + Q 1.50 por cada millar arriba de Q 10,000", paga: RGP, fuente: "rgp" },
    ],
  },
  "contrato-de-opcion-de-compra": { lineas: [...escritura("determinado"), porConfirmar("Anotación de la opción, si se inscribe", RGP, "rgp")] },
  "usufructo-uso-o-habitacion": { lineas: [...escritura("determinado"), impuestoContrato, porConfirmar("Inscripción del derecho", RGP, "rgp")] },
  "constitucion-de-servidumbre": { lineas: [...escritura("indeterminado"), porConfirmar("Inscripción de la servidumbre en cada finca", RGP, "rgp")] },
  "compraventa-de-vehiculo": {
    lineas: [...legalizacionFirmas, porConfirmar("Impuesto de la compraventa de vehículos usados y traspaso", "SAT", "firma")],
    nota: "Si el vehículo es nuevo, el traspaso lo hace la agencia con la factura.",
  },
  "comodato-prestamo-de-uso-de-un-bien": { lineas: legalizacionFirmas, nota: "Si el bien es un inmueble y se hace en escritura pública, se suman el papel de protocolo y el timbre notarial." },
  "capitulaciones-matrimoniales": { lineas: [...escritura("indeterminado"), porConfirmar("Anotación en el Registro Civil", "RENAP", "firma")] },
  "cesion-de-derechos-hereditarios-posesorios-o-litigiosos": { lineas: [...escritura("determinado"), impuestoContrato] },
  "finiquito-laboral": { lineas: legalizacionFirmas, nota: "Solo si se legalizan las firmas, que es lo recomendable." },
  "contrato-de-apertura-de-credito": {
    lineas: [...escritura("determinado"), impuestoContrato, porConfirmar("Inscripción de la garantía, si la hay", RGP, "rgp")],
  },
  "contrato-de-hipoteca": {
    lineas: [
      ...escritura("determinado"),
      { concepto: "Inscripción de la hipoteca", monto: "Q 160 + Q 1.50 por cada millar arriba de Q 10,000", paga: RGP, fuente: "rgp" },
    ],
  },
  "contrato-de-fianza": contratoPrivado(),
  "carta-de-credito-importacion-o-exportacion": sinCostos("No hay costos oficiales. El banco cobra sus comisiones, que cambian según el banco."),
  "contrato-de-licencia-o-cesion-de-derechos-de-autor-y-software": {
    lineas: [...legalizacionFirmas, impuestoContrato, porConfirmar("Inscripción en el registro, si se inscribe", RPI, "rpi")],
  },
  "litigio-mercantil": litigio,
  // Nuevos (21 dic): costos por confirmar con el abogado.
  "cumplimiento-del-decreto-15-2026-administradores-gerentes-y-beneficiario-final": POR_CONFIRMAR,
  "constitucion-de-asociacion-civil-ong-o-fundacion": POR_CONFIRMAR,
  "inscripcion-como-proveedor-del-estado-rgae": POR_CONFIRMAR,
  "registro-sanitario-o-licencia-sanitaria-mspas": POR_CONFIRMAR,
  "queja-ante-diaco-defensa-del-consumidor": POR_CONFIRMAR,
  "titulacion-supletoria": POR_CONFIRMAR,
  "regimen-de-propiedad-horizontal-condominios-y-edificios": POR_CONFIRMAR,
  "proceso-sucesorio-extrajudicial-intestado-o-testamentario-ante-notario": POR_CONFIRMAR,
  "divorcio-voluntario-mutuo-acuerdo": POR_CONFIRMAR,
  "pension-alimenticia-convenio-o-demanda": POR_CONFIRMAR,
  "identificacion-de-persona-o-de-tercero-jurisdiccion-voluntaria-notarial": POR_CONFIRMAR,
  "rectificacion-de-partida-o-asiento-en-renap": POR_CONFIRMAR,
  "declaracion-de-union-de-hecho-ante-notario": POR_CONFIRMAR,
  "matrimonio-civil-ante-notario": POR_CONFIRMAR,
  "permiso-de-trabajo-para-extranjeros-mintrab-y-residencia-migracion": POR_CONFIRMAR,
  "autorizacion-notarial-para-salida-del-pais-de-menores": POR_CONFIRMAR,
};

export function costsFor(slug: string): ServiceCosts | null {
  return SERVICE_COSTS[slug] ?? null;
}
