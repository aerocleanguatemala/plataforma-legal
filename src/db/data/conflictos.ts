/**
 * "¿Qué conflicto tienes?": la entrada a Resolución de conflictos por el problema del cliente, no por la rama del derecho.
 * Cada opción lleva al servicio donde nos cuenta su caso. BORRADOR por validar con la firma.
 */
export type ConflictChoice = { icon: string; title: string; help: string; service: string };

export const CONFLICT_CHOICES: ConflictChoice[] = [
  { icon: "dinero", title: "Me deben dinero", help: "Facturas, préstamos, cheques o pagarés sin pagar.", service: "cobro-extrajudicial" },
  { icon: "contrato-roto", title: "No cumplieron un contrato", help: "Un cliente, proveedor o socio comercial no cumplió lo acordado.", service: "litigio-civil-y-mercantil" },
  { icon: "casa", title: "Un inquilino no se quiere salir", help: "No paga la renta o ya terminó el contrato y sigue en el inmueble.", service: "desocupacion-de-inmueble-inquilino-que-no-se-quiere-salir" },
  { icon: "laboral", title: "Un problema con un trabajador", help: "Demandas, reclamos o conflictos con trabajadores o extrabajadores.", service: "litigio-laboral-para-empresas-y-empleadores" },
  { icon: "socios", title: "Un conflicto entre socios", help: "Desacuerdos sobre la sociedad, sus decisiones o sus acciones.", service: "disputas-societarias" },
  { icon: "alerta", title: "Me estafaron o se apropiaron de algo", help: "Estafa, apropiación indebida, falsificación de documentos.", service: "litigio-penal-delitos-economicos" },
  { icon: "acusado", title: "Me acusan de un delito económico", help: "A ti o a tu empresa, por temas de negocio (delitos de cuello blanco).", service: "litigio-penal-delitos-economicos" },
  { icon: "impuestos", title: "La SAT me hizo un ajuste o una multa", help: "Ajustes, multas, cobros o requerimientos de la SAT.", service: "litigio-fiscal-sat-y-aduanas" },
  { icon: "gobierno", title: "Una entidad de gobierno me sancionó", help: "Una municipalidad, un ministerio u otra institución pública.", service: "litigio-administrativo-gobierno-ministerios-y-municipalidades" },
  { icon: "derechos", title: "Una autoridad violó mis derechos", help: "Amparo o inconstitucionalidad ante la Corte de Constitucionalidad.", service: "litigio-constitucional-amparo-e-inconstitucionalidad" },
  { icon: "pregunta", title: "Otro problema o no sé qué es", help: "Cuéntanos qué pasa y un abogado te orienta.", service: "evaluacion-inicial-de-caso" },
];

/** Ramas que atiende la firma, para explicarlas en la página. */
export const CONFLICT_BRANCHES = [
  "Civil y mercantil: contratos, deudas, socios e inmuebles",
  "Penal: solo delitos económicos o de cuello blanco",
  "Administrativo: municipalidades, ministerios y otras entidades públicas",
  "Constitucional: amparos e inconstitucionalidades",
  "Laboral: conflictos con trabajadores",
  "Fiscal: SAT y aduanas",
];

/**
 * Tipos de sociedad del Código de Comercio, explicados en sencillo. BORRADOR por validar con la firma.
 * La regla es la sociedad anónima; la de responsabilidad limitada es la excepción más común.
 */
export const SOCIETY_TYPES: { title: string; badge?: string; body: string; service?: string }[] = [
  {
    title: "Sociedad anónima (S.A.)",
    badge: "La más usada",
    body: "El capital se divide en acciones y cada accionista responde solo hasta lo que aportó. Es la opción para casi cualquier negocio: es fácil sumar socios, vender acciones y recibir inversión.",
    service: "constitucion-de-sociedad-anonima",
  },
  {
    title: "Sociedad de responsabilidad limitada",
    body: "Los socios también responden solo hasta su aporte, pero el capital se divide en aportaciones (no en acciones) y puede tener hasta 20 socios. Sirve para negocios pequeños y cerrados.",
    service: "constitucion-de-sociedad-de-responsabilidad-limitada",
  },
  {
    title: "Sociedad de emprendimiento",
    body: "Figura de la Ley de Emprendimiento para empresas que empiezan, con un trámite más simple. Un abogado te dice si te conviene.",
    service: "constitucion-de-sociedad-emergente-o-de-emprendimiento",
  },
  {
    title: "Otras: colectiva y en comandita",
    body: "En estas, algunos o todos los socios responden con su patrimonio personal. Casi no se usan hoy; si te interesan, consulta con un abogado.",
    service: "consulta-legal-por-hora",
  },
];
