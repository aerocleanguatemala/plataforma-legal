/**
 * Términos y condiciones de cada plan (pedido de Pablo, 21 dic 2026: "cada plan debe tener sus términos y condiciones").
 *
 * - Precio y cupos salen de los datos del plan (subscription_plans y plan_allowances).
 * - Las restricciones salen de /mnt/project-files/planes/restricciones-planes.md (pedido de Pablo, 21 dic: "mitiga todos
 *   los riesgos... apliquemos restricciones"). Donde chocan con textos anteriores, vale ese archivo. Cada plan muestra
 *   solo lo que le aplica, según sus cupos (litigio, marca, sociedad, actas, asesorías presenciales).
 * - Las cifras propuestas por Claude, que Pablo puede ajustar, viven solo en LIMITES.
 * - Los Términos generales remiten a estas páginas y, si algo no coincide, mandan las del plan.
 */
import { formatMoney } from "@/lib/quote/engine";
import type { LegalDoc, LegalSection } from "./documentos";

/** Sube esta versión al cambiar el texto fijo de abajo; se guarda con cada aceptación al pagar un plan. */
export const PLAN_TERMS_VERSION = "plan-borrador-2026-12-21b";

/** El pago anual equivale a 10 mensualidades (2 meses gratis). Aprobado por Pablo, 21 dic. */
export const MESES_PAGO_ANUAL = 10;

/** Cifras de las restricciones. Las marcadas (P) son propuesta, por confirmar con Pablo: cámbialas solo aquí. */
export const LIMITES = {
  paginasDocumento: 10,
  horasDocumento: 2, // (P)
  rondasCambios: 2, // (P)
  diasParaCambios: 15, // (P)
  firmasLegalizacion: 2, // (P)
  horasCancelarAsesoria: 24, // (P)
  diasEntregaInformacion: 30, // (P)
  puntosActa: 3, // (P)
  sociosSociedad: 3, // (P)
  horasLitigio: 40,
  mesesParaLitigio: 3,
  avisoCambioCondicionesMeses: 2, // (P)
  /** Documentos en trámite al mismo tiempo. (P) */
  enTramite: { arranque: 1, pyme: 2, empresa: 3 } as Record<string, number>,
} as const;

export type PlanForTerms = {
  slug: string;
  name: string;
  priceMonthly: number | null;
  currency?: string;
  features: string[];
};
export type AllowanceForTerms = { name: string; quantity: number | null; period: "mes" | "año" };

const tiene = (allowances: AllowanceForTerms[], re: RegExp) =>
  allowances.some((a) => re.test(a.name) && (a.quantity === null || a.quantity > 0));

/** Un plan incluye litigio si alguno de sus cupos es de litigio. */
export const planHasLitigio = (allowances: AllowanceForTerms[]) => tiene(allowances, /litigio/i);

/** Permanencia aprobada: 12 meses si el plan incluye litigio; 3 meses si no (Arranque). */
export const permanenciaMeses = (allowances: AllowanceForTerms[]) => (planHasLitigio(allowances) ? 12 : 3);

export const planTermsHref = (slug: string) => `/terminos/planes/${slug}`;

const cupo = (a: AllowanceForTerms) => `${a.quantity ?? "Sin límite de"} ${a.period === "año" ? "al año" : "al mes"}: ${a.name}.`;
const conPunto = (t: string) => (/[.!?]$/.test(t) ? t : `${t}.`);
/** Beneficios que no repiten un cupo ni el precio anual (esos ya salen en sus secciones). */
const beneficios = (features: string[]) => features.filter((f) => !/^\d|^Pago anual|^Hasta \d/i.test(f)).map(conPunto);

export function planTerms(plan: PlanForTerms, allowances: AllowanceForTerms[]): LegalDoc {
  const L = LIMITES;
  const cur = plan.currency ?? "GTQ";
  const litigio = planHasLitigio(allowances);
  const marca = tiene(allowances, /marca/i);
  const sociedad = tiene(allowances, /sociedad/i);
  const actas = tiene(allowances, /acta|nombramiento/i);
  const presencial = tiene(allowances, /presencial/i) || plan.features.some((f) => /presencial/i.test(f));
  const meses = permanenciaMeses(allowances);
  const enTramite = L.enTramite[plan.slug] ?? 1;
  const mensual = plan.priceMonthly;

  const s: Omit<LegalSection, "title">[] & { title: string }[] = [];
  const add = (sec: Omit<LegalSection, "title"> & { title: string }) => s.push({ ...sec, title: `${s.length + 1}. ${sec.title}` });

  add({
    id: "precio",
    title: "Precio y forma de pago",
    list:
      mensual === null
        ? ["El precio del plan está por confirmar."]
        : [
            `Pago mensual: ${formatMoney(mensual, cur)} al mes, más IVA.`,
            `Pago anual: ${formatMoney(mensual * MESES_PAGO_ANUAL, cur)} al año, más IVA. Equivale a ${MESES_PAGO_ANUAL} mensualidades: dos meses gratis.`,
            "El plan se cobra a la misma tarjeta cada mes o cada año, según la forma de pago que elijas.",
          ],
    body: [],
  });

  add({
    id: "incluye",
    title: "Qué incluye",
    list: [...allowances.map(cupo), ...beneficios(plan.features)],
    body: [
      "Lo que no uses en el período no se acumula ni se reembolsa. Lo que pase de tus cupos se cobra aparte, al precio publicado en la página del plan.",
    ],
  });

  add({
    id: "quien",
    title: "Quién puede usar el plan",
    list: [
      "Solo la persona o empresa del NIT que contrató el plan. No cubre a empresas relacionadas, socios a título personal, familiares ni clientes del cliente. El plan no se puede revender ni ceder.",
      "Cada persona o empresa puede tener un solo plan vigente. Si necesitas más, puedes subir de plan o pagar lo adicional. Cancelar y volver a contratar no reinicia los cupos anuales.",
      "La firma puede rechazar un encargo por conflicto de interés, ilegalidad, falta de información o riesgo ético. Si lo rechaza, no se usa tu cupo.",
      "Respondes por la veracidad de los datos y documentos que entregas.",
    ],
    body: [],
  });

  add({
    id: "documentos",
    title: "Documentos",
    list: [
      "Un documento es un solo instrumento. Por ejemplo, 20 contratos de trabajo son 20 documentos, aunque el texto sea igual.",
      `Cada documento es de hasta ${L.paginasDocumento} páginas, entre dos partes, en español y con términos estándar, con hasta ${L.horasDocumento} horas de trabajo de abogado. Si necesita más, te lo cotizamos antes de empezar.`,
      `Incluye ${L.rondasCambios} rondas de cambios, pedidas dentro de los ${L.diasParaCambios} días siguientes a la entrega. Cambiar el objeto o las partes es un documento nuevo.`,
      `Revisión de contrato: hasta ${L.paginasDocumento} páginas, con comentarios por escrito. Negociar con la otra parte usa asesorías.`,
      "Carta de abogado: una carta a un destinatario. No incluye el seguimiento ni la negociación.",
      "Los contratos sobre inmuebles que requieren escritura pública, y los financiamientos, fideicomisos y garantías, se cotizan aparte.",
      ...(actas
        ? [
            `Acta: hasta ${L.puntosActa} puntos de agenda. No incluye convocar, asistir a la asamblea ni llevar los libros.`,
            "Nombramiento: un cargo por documento.",
          ]
        : ["Este plan no incluye actas ni nombramientos."]),
    ],
    body: [],
  });

  add({
    id: "legalizaciones",
    title: "Legalizaciones",
    list: [
      `Cada legalización cuenta como un documento: hasta ${L.paginasDocumento} páginas en total, un solo juego y hasta ${L.firmasLegalizacion} firmas. Las páginas, juegos o firmas de más se cotizan.`,
      "La firma se hace en la oficina del notario, con cita. Ir a otro lugar tiene costo adicional.",
      "El notario puede negarse si no se comprueba la identidad o la capacidad de quien firma.",
    ],
    body: [],
  });

  add({
    id: "asesorias",
    title: "Asesorías",
    list: [
      "Cada asesoría es una hora seguida, sobre temas de tu empresa y con cita. Lo que sobre de la hora no se guarda.",
      `Si cancelas con menos de ${L.horasCancelarAsesoria} horas o no llegas, la asesoría se da por usada.`,
      "No incluye dictámenes ni opiniones por escrito, que se cotizan.",
      "Los mensajes y llamadas son para dar seguimiento a lo que ya está en trámite. Una consulta nueva usa una asesoría. El análisis de un conflicto también usa una asesoría.",
      presencial
        ? "Hasta 2 de tus 5 asesorías del mes pueden ser presenciales, en la oficina de la firma y según disponibilidad. Ir a donde estás tiene costo adicional."
        : "Las asesorías son en línea (videollamada).",
    ],
    body: [],
  });

  if (marca) {
    add({
      id: "marca",
      title: "Registro de marca",
      list: [
        "Cada registro es una marca en una sola clase, en Guatemala. Cada clase adicional cuenta como otra marca.",
        "Cubre hasta presentar la solicitud y darle seguimiento ordinario. Las oposiciones, objeciones, recursos, renovaciones y registros en otros países se cotizan.",
        "No se garantiza que el Registro apruebe la marca. Si la rechaza, el cupo se da por usado.",
        "Los gastos del registro (tasas y publicaciones) se pagan aparte.",
      ],
      body: [],
    });
  }

  if (sociedad) {
    add({
      id: "sociedad",
      title: "Constitución o modificación de sociedad",
      list: [
        `Constitución: hasta ${L.sociosSociedad} socios, estatutos estándar y aportes en dinero.`,
        "Los aportes de inmuebles u otros bienes, los socios extranjeros o que firman desde otro país, y las fusiones o escisiones se cotizan.",
        "Una modificación es un solo cambio de la escritura.",
        "Los gastos (Registro Mercantil, timbres y publicaciones) se pagan aparte.",
      ],
      body: [],
    });
  }

  if (litigio) {
    add({
      id: "litigio",
      title: "Litigio incluido",
      list: [
        `Cubre solo casos sencillos de cobro, desocupación, laborales y civiles, hasta ${L.horasLitigio} horas de trabajo por litigio y hasta la sentencia de primera instancia. La firma te avisa antes de llegar a ${L.horasLitigio} horas; lo que siga se cotiza.`,
        "Ningún caso queda incluido hasta que la firma lo evalúa y te lo confirma por escrito. Si por su valor (según el arancel) o por su complejidad supera lo que cubre el plan, te lo cotizamos antes de empezar.",
        "Un demandante contra un demandado, en el departamento de Guatemala. Fuera de ahí se cotizan los traslados y el tiempo.",
        "No incluye reconvenciones, amparos, medidas o incidentes que alarguen el caso, ni ejecutar la sentencia: se cotizan.",
        "Quedan fuera los asuntos penales, constitucionales, fiscales y administrativos, los arbitrajes, los casos con varias partes, los pleitos entre tus socios y los casos contra otros clientes de la firma. Tampoco cubre conflictos que empezaron antes de contratar el plan.",
        ...(tiene(allowances, /litigios/i) || allowances.some((a) => /litigio/i.test(a.name) && (a.quantity ?? 0) > 1)
          ? ["Solo puede haber un litigio del plan en trámite a la vez."]
          : []),
        `El litigio incluido está disponible después de ${L.mesesParaLitigio} meses pagados del plan.`,
        "No se garantiza el resultado. Los gastos del juicio se pagan aparte.",
      ],
      body: [],
    });
  }

  add({
    id: "tiempos",
    title: "Tiempos",
    list: [
      '"Respuesta en menos de 24 horas" es el primer contacto, no la entrega del trabajo. La fecha de entrega se confirma en cada pedido.',
      `Puedes tener hasta ${enTramite} ${enTramite === 1 ? "documento" : "documentos"} en trámite al mismo tiempo. Los demás esperan turno, aunque se pidan el último día del mes, y cuentan en el mes en que se pidieron.`,
      "Los trabajos urgentes están sujetos a disponibilidad y tienen costo adicional.",
      `Si no entregas la información que pedimos en ${L.diasEntregaInformacion} días, el encargo se cierra y el cupo se da por usado.`,
    ],
    body: [],
  });

  add({
    id: "gastos",
    title: "Gastos y lo que se cotiza aparte",
    list: [
      "Los gastos nunca están incluidos: registros, timbres, publicaciones, aranceles, notificaciones, impuestos y pagos a terceros. Se pagan aparte, al costo.",
      "Todo lo que pase de los límites de este plan se cotiza, y no se empieza sin tu aprobación.",
    ],
    body: [],
  });

  add({
    id: "cancelacion",
    title: "Permanencia, cambios de plan y cancelación",
    list: [
      `Este plan tiene una permanencia mínima de ${meses} meses${litigio ? ", porque incluye litigio" : ""}.`,
      "Pago mensual: para cancelar debes pedirlo con al menos 2 meses de aviso. El plan termina al cierre del primer mes del plan que se cumpla 2 meses o más después de tu solicitud, y esas mensualidades se cobran." +
        (litigio ? "" : ` Si pides cancelar antes de cumplir ${meses} meses, el plan termina en la fecha que llegue más tarde: ese aviso o el final del mes ${meses}.`),
      "Pago anual: no hay devolución si cancelas. El plan sigue activo hasta que termina el año pagado y ya no se renueva.",
      ...(litigio
        ? [
            `Si cancelas antes de los ${meses} meses, o dejas de pagar, pagas lo que sea menor: el litigio ya trabajado, según la etapa en que vaya, o las mensualidades que faltan para completar los ${meses} meses.`,
          ]
        : []),
      ...(marca || sociedad
        ? [`Si cancelas antes de los ${meses} meses, pagas a precio normal ${[marca && "las marcas", sociedad && "la sociedad"].filter(Boolean).join(" y ")} que ya usaste.`]
        : []),
      `Subir de plan: en cualquier momento. Bajar de plan: con 2 meses de aviso${litigio ? ` y después de los ${meses} meses` : ""}.`,
      `La firma puede ajustar precios o condiciones avisándote con ${L.avisoCambioCondicionesMeses} meses. Si no aceptas, puedes cancelar. El cambio no afecta un año ya pagado.`,
    ],
    body: [],
  });

  add({
    id: "pagos-atrasados",
    title: "Pagos atrasados",
    list: [
      "Si un cobro no pasa, te avisamos y tienes 10 días para ponerte al día. Con un pago atrasado no se inician trabajos nuevos, también durante esos 10 días. Después se suspenden los servicios del plan hasta que pagues. Mientras tanto cuidamos los plazos de tus procesos.",
      ...(litigio
        ? ["Si no pagas lo que corresponde, la firma puede renunciar al patrocinio del caso. Te avisa con anticipación razonable para que nombres a otro abogado, te entrega el expediente y avisa al tribunal."]
        : []),
    ],
    body: [],
    pending: "Confirmar los 10 días de gracia.",
  });

  add({
    id: "al-terminar",
    title: "Qué pasa con tus asuntos al terminar el plan",
    list: [
      litigio
        ? "Cuando el plan termina, la firma deja de atender los litigios y demás asuntos que el plan cubría, y debes nombrar a otro abogado antes de esa fecha. Los 2 meses de aviso son tu tiempo para hacerlo."
        : "Cuando el plan termina, la firma deja de atender los asuntos que el plan cubría. Si alguno sigue abierto, debes buscar otro abogado antes de esa fecha o contratarlo con nosotros aparte.",
      litigio
        ? "Hasta entonces cuidamos los plazos de tus procesos. Te entregamos tu expediente y, si hay un juicio en curso, avisamos al tribunal, sin dejarte sin defensa."
        : "Te entregamos los documentos de tus asuntos para que los conserves.",
      "Los asuntos que pagaste aparte del plan no se afectan.",
    ],
    body: [],
  });

  add({
    id: "generales",
    title: "Términos generales",
    body: [
      "Además de estas condiciones, aplican los Términos y condiciones generales y la Política de privacidad (datos, confidencialidad, responsabilidad, pagos). Si algo no coincide, mandan estas condiciones del plan.",
    ],
    pending:
      `Cifras propuestas, por confirmar: ${L.horasDocumento} horas por documento, ${L.rondasCambios} rondas de cambios en ${L.diasParaCambios} días, ${L.firmasLegalizacion} firmas por legalización, ${L.horasCancelarAsesoria} horas para cancelar una asesoría, ${L.diasEntregaInformacion} días para entregar información, documentos en trámite a la vez (1, 2 y 3 según el plan)` +
      (actas ? `, ${L.puntosActa} puntos por acta` : "") +
      (sociedad ? `, ${L.sociosSociedad} socios por sociedad` : "") +
      (litigio ? ", litigio solo en el departamento de Guatemala" : "") +
      `, y ${L.avisoCambioCondicionesMeses} meses de aviso para cambiar condiciones.`,
  });

  return {
    title: `Términos y condiciones del Plan ${plan.name}`,
    intro: [
      `Estas condiciones aplican al Plan ${plan.name}. Al contratarlo y pagarlo aceptas estas condiciones, los Términos y condiciones generales y la Política de privacidad.`,
    ],
    sections: s as LegalSection[],
  };
}
