/** Entradas "¿Qué necesitas?". Las carga seed.ts y las mantiene al día scripts/servicios-nuevos.mts. */
/** Entrada por problema, en palabras del cliente. Los servicios se buscan por nombre exacto. */
export type Need = {
  slug: string;
  title: string;
  description: string;
  /** Lo principal para resolver esa necesidad. */
  services: string[];
  /** Servicios adicionales que suelen ir de la mano ("También te puede servir"). */
  extras?: string[];
};

export const NEEDS: Need[] = [
  {
    slug: "abrir-una-empresa",
    title: "Quiero abrir una empresa",
    description: "Constituye tu sociedad o inscribe tu empresa individual. Si quieres, suma el registro de tu marca.",
    services: [
      "Constitución de sociedad anónima",
      "Constitución de sociedad de responsabilidad limitada",
      "Constitución de sociedad emergente o de emprendimiento",
      "Inscripción de comerciante individual y empresa",
    ],
    extras: [
      "Consulta y reserva de nombre de empresa o sociedad",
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
