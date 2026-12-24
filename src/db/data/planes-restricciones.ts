/**
 * Restricciones de los planes, en un solo lugar.
 * - TARJETA: las principales (máximo 8) que se muestran en "Aplican restricciones" de cada plan.
 * - terminosDelPlan(slug): la lista completa por secciones, para los términos y condiciones de cada plan.
 * Fuente: pedidos de Pablo (13 y 21 dic 2026) y /mnt/project-files/planes/restricciones-planes.md.
 * Las cifras marcadas (P) en ese archivo son propuesta de Claude y Pablo puede ajustarlas.
 * Los controles de páginas, turnos y horas los aplica el abogado al recibir el pedido (no hay control automático).
 */
export type PlanSlug = "arranque" | "pyme" | "empresa";
const TODOS: PlanSlug[] = ["arranque", "pyme", "empresa"];
const CON_LITIGIO: PlanSlug[] = ["pyme", "empresa"];

export const GASTOS_APARTE =
  "El plan cubre solo honorarios y asesoría. Los gastos (registros, timbres, publicaciones, aranceles, notificaciones, impuestos y pagos a terceros) nunca están incluidos y se pagan aparte.";

// Pablo (21 dic 2026): restricciones del litigio incluido, sin montos en quetzales.
export const LITIGIO_INCLUIDO =
  "Incluye litigios sencillos de cobro, desocupación, laborales y civiles, hasta 40 horas por litigio y hasta la sentencia de primera instancia. La firma evalúa cada caso y confirma por escrito si está incluido. Si por su valor, según el arancel, o por su complejidad supera lo que cubre el plan, te damos una cotización antes de empezar. No incluye asuntos penales, constitucionales, fiscales ni administrativos, arbitrajes ni casos con varias partes. No cubre conflictos anteriores al plan. Disponible después de 3 meses pagados.";

const CANCELAR_2_MESES = "Para cancelar un plan mensual se avisa con por lo menos 2 meses de anticipación; esas mensualidades se cobran.";
const ANUAL_SIN_DEVOLUCION = "El pago anual no tiene devolución: si cancelas, el plan sigue hasta el final del año pagado y no se renueva.";

/** Lo que se ve en la tarjeta de cada plan (máximo 8). */
export const TARJETA: Record<PlanSlug, string[]> = {
  arranque: [
    "Documentos de hasta 10 páginas, dos partes y términos estándar, con hasta 2 horas de abogado cada uno. Lo que pase se cotiza antes de empezar.",
    "Cada documento incluye 2 rondas de cambios, pedidas dentro de los 15 días siguientes a la entrega.",
    "Cada legalización cuenta como un documento: hasta 10 páginas, un juego y 2 firmas, en la oficina del notario.",
    "Solo para la empresa o persona del NIT contratado. No se puede ceder ni revender.",
    GASTOS_APARTE,
    "Atención y asesorías en línea. No incluye actas, nombramientos, marca, sociedad ni litigio.",
    `Permanencia mínima de 3 meses. ${CANCELAR_2_MESES}`,
    ANUAL_SIN_DEVOLUCION,
  ],
  pyme: [
    "Documentos de hasta 10 páginas, dos partes y términos estándar, con hasta 2 horas de abogado cada uno. Lo que pase se cotiza antes de empezar.",
    "Cada documento incluye 2 rondas de cambios, pedidas dentro de los 15 días siguientes a la entrega.",
    "Cada legalización cuenta como un documento: hasta 10 páginas, un juego y 2 firmas, en la oficina del notario.",
    "Solo para la empresa o persona del NIT contratado. No se puede ceder ni revender.",
    GASTOS_APARTE,
    "Litigio sencillo de cobro, desocupación, laboral o civil: hasta 40 horas y primera instancia, aceptado por escrito por la firma y disponible tras 3 meses pagados.",
    `Permanencia mínima de 12 meses. ${CANCELAR_2_MESES} ${ANUAL_SIN_DEVOLUCION}`,
    "Atención y asesorías en línea.",
  ],
  empresa: [
    "Documentos de hasta 10 páginas, dos partes y términos estándar, con hasta 2 horas de abogado cada uno. Lo que pase se cotiza antes de empezar.",
    "Cada documento incluye 2 rondas de cambios, pedidas dentro de los 15 días siguientes a la entrega.",
    "Cada legalización cuenta como un documento: hasta 10 páginas, un juego y 2 firmas, en la oficina del notario.",
    "Solo para la empresa o persona del NIT contratado. No se puede ceder ni revender.",
    GASTOS_APARTE,
    "Litigio sencillo de cobro, desocupación, laboral o civil: hasta 40 horas y primera instancia, aceptado por escrito por la firma y disponible tras 3 meses pagados.",
    `Permanencia mínima de 12 meses. ${CANCELAR_2_MESES} ${ANUAL_SIN_DEVOLUCION}`,
    "Hasta 2 de las 5 asesorías del mes pueden ser presenciales, en la oficina de la firma y según disponibilidad.",
  ],
};

type Item = { texto: string; planes?: PlanSlug[] };
type Seccion = { titulo: string; planes?: PlanSlug[]; items: Item[] };

const SECCIONES: Seccion[] = [
  {
    titulo: "Quién usa el plan",
    items: [
      { texto: "Solo la empresa o persona del NIT contratado. No cubre a empresas relacionadas, socios a título personal, familiares ni a tus propios clientes. No se puede revender ni ceder." },
      { texto: "Un solo plan vigente por empresa o persona (por NIT). Si necesitas más, cambias a un plan mayor." },
      { texto: "La firma puede rechazar un encargo por conflicto de interés, ilegalidad, falta de información o riesgo ético. Si lo rechaza, no gasta cupo." },
      { texto: "Respondes por la veracidad de tus datos y documentos." },
    ],
  },
  {
    titulo: "Documentos",
    items: [
      { texto: "Un documento = un solo instrumento. 20 contratos de trabajo son 20 documentos, aunque el texto sea igual." },
      { texto: "Hasta 10 páginas, dos partes, en español y con términos estándar. Los contratos largos, con varias partes o complejos tienen costo adicional." },
      { texto: "Hasta 2 horas de trabajo de abogado por documento. Si se necesita más, se cotiza antes de empezar." },
      { texto: "Incluye 2 rondas de cambios, pedidas dentro de los 15 días siguientes a la entrega. Cambiar el objeto o las partes es un documento nuevo." },
      { texto: "Revisión de contrato: hasta 10 páginas, con comentarios por escrito. Negociar con la otra parte usa asesorías." },
      { texto: "Carta de abogado: una carta a un destinatario. No incluye el seguimiento ni la negociación." },
      { texto: "Contratos sobre inmuebles que requieran escritura pública, y financiamientos, fideicomisos o garantías: se cotizan aparte." },
      { texto: "Las actas y los nombramientos no cuentan como documento en este plan.", planes: ["arranque"] },
      { texto: "Documento extra, fuera del cupo: Q450 + IVA." },
      { texto: "Lo que no uses en el mes no se acumula." },
    ],
  },
  {
    titulo: "Legalizaciones",
    items: [
      { texto: "Cada una cuenta como un documento: hasta 10 páginas en total, un solo juego y hasta 2 firmas. Páginas, juegos o firmas de más se cotizan." },
      { texto: "La firma se hace en la oficina del notario, con cita. Ir a otro lugar tiene costo adicional." },
      { texto: "El notario puede negarse si no se comprueba la identidad o la capacidad de quien firma." },
    ],
  },
  {
    titulo: "Asesorías",
    items: [
      { texto: "Cada asesoría es una hora seguida, sobre temas de la empresa y con cita. Lo que sobre de la hora no se guarda. El análisis de un conflicto usa una asesoría." },
      { texto: "La atención y las asesorías son en línea (videollamada).", planes: ["arranque", "pyme"] },
      { texto: "Hasta 2 de las 5 asesorías del mes pueden ser presenciales, en la oficina de la firma y según disponibilidad. Ir a donde tú estés tiene costo adicional.", planes: ["empresa"] },
      { texto: "Cancelar con menos de 24 horas o no llegar usa la asesoría." },
      { texto: "No incluye dictámenes ni opiniones por escrito, que se cotizan." },
      { texto: "Los mensajes y llamadas son para dar seguimiento a lo que ya está en trámite. Una consulta nueva usa una asesoría." },
    ],
  },
  {
    titulo: "Tiempos",
    items: [
      { texto: "\"Respuesta en menos de 24 horas\" es el primer contacto, no la entrega del trabajo. La fecha de entrega se confirma en cada pedido." },
      { texto: "Documentos en trámite al mismo tiempo: 1. Los demás esperan turno y cuentan en el mes en que se pidieron.", planes: ["arranque"] },
      { texto: "Documentos en trámite al mismo tiempo: 2. Los demás esperan turno y cuentan en el mes en que se pidieron.", planes: ["pyme"] },
      { texto: "Documentos en trámite al mismo tiempo: 3. Los demás esperan turno y cuentan en el mes en que se pidieron.", planes: ["empresa"] },
      { texto: "Trabajos urgentes: sujetos a disponibilidad y a costo adicional." },
      { texto: "Si no entregas la información en 30 días, el encargo se cierra y el cupo se da por usado." },
    ],
  },
  {
    titulo: "Lo que no incluye",
    planes: ["arranque"],
    items: [{ texto: "No incluye actas, nombramientos, registro de marca, sociedades ni litigios: se cotizan aparte." }],
  },
  {
    titulo: "Actas y nombramientos",
    planes: CON_LITIGIO,
    items: [
      { texto: "Acta: hasta 3 puntos de agenda. No incluye convocar, asistir a la asamblea ni llevar los libros." },
      { texto: "Nombramiento: un cargo por documento." },
    ],
  },
  {
    titulo: "Registro de marca",
    planes: CON_LITIGIO,
    items: [
      { texto: "1 marca al año.", planes: ["pyme"] },
      { texto: "2 marcas al año.", planes: ["empresa"] },
      { texto: "Una marca en una sola clase, en Guatemala. Cada clase adicional cuenta como otra marca." },
      { texto: "Hasta presentar la solicitud y darle seguimiento ordinario. Oposiciones, objeciones, recursos, renovaciones y registros en otros países se cotizan." },
      { texto: "No se garantiza que el Registro la apruebe. Si la rechaza, el cupo se da por usado." },
      { texto: "Gastos aparte." },
    ],
  },
  {
    titulo: "Sociedad",
    planes: ["empresa"],
    items: [
      { texto: "1 constitución o modificación de sociedad al año. Gastos aparte." },
      { texto: "Hasta 3 socios, estatutos estándar y aportes en dinero." },
      { texto: "Aportes de inmuebles o bienes, socios extranjeros o que firman desde otro país, y fusiones o escisiones: se cotizan." },
      { texto: "Una modificación = un solo cambio de la escritura." },
    ],
  },
  {
    titulo: "Litigio incluido",
    planes: CON_LITIGIO,
    items: [
      { texto: "1 litigio sencillo al año, desde la demanda hasta la sentencia de primera instancia. Recursos y apelaciones se cotizan aparte.", planes: ["pyme"] },
      { texto: "Hasta 2 litigios sencillos al año, desde la demanda hasta la sentencia de primera instancia. Recursos y apelaciones se cotizan aparte.", planes: ["empresa"] },
      { texto: LITIGIO_INCLUIDO },
      { texto: "Un demandante contra un demandado, en el departamento de Guatemala. Fuera de ahí se cotizan los traslados y el tiempo." },
      { texto: "No incluye reconvenciones, amparos, medidas o incidentes que alarguen el caso, ni ejecutar la sentencia: se cotizan." },
      { texto: "La firma avisa antes de llegar a 40 horas. Lo que siga se cotiza." },
      { texto: "Un litigio del plan en trámite a la vez.", planes: ["empresa"] },
      { texto: "No cubre pleitos entre tus socios ni contra otros clientes de la firma." },
      { texto: "Las audiencias y diligencias del litigio incluido se atienden como lo pida el tribunal." },
      { texto: "No se garantiza el resultado." },
      { texto: "Gastos aparte." },
    ],
  },
  {
    titulo: "Pagos, gastos y cambios de plan",
    items: [
      { texto: GASTOS_APARTE },
      { texto: "No trabajamos por recuperación ni por porcentaje de éxito: todo se cubre con el plan o con honorarios fijos." },
      { texto: "Si un pago no pasa, te avisamos y tienes 10 días para ponerte al día. Después se suspenden los servicios del plan.", planes: ["arranque"] },
      { texto: "Si un pago no pasa, te avisamos y tienes 10 días para ponerte al día. Después se suspenden los servicios del plan, pero cuidamos los plazos de tus juicios en curso.", planes: CON_LITIGIO },
      { texto: "Con un pago atrasado no se inician trabajos nuevos, también durante los 10 días de gracia." },
      { texto: "Subir de plan: en cualquier momento. Bajar de plan: con 2 meses de aviso.", planes: ["arranque"] },
      { texto: "Subir de plan: en cualquier momento. Bajar de plan: después de los 12 meses y con 2 meses de aviso.", planes: CON_LITIGIO },
      { texto: "La firma puede ajustar precios o condiciones avisando con 2 meses. Si no lo aceptas, puedes cancelar. No afecta el año ya pagado." },
      { texto: "Todo lo que pase de los límites se cotiza y no se empieza sin tu aprobación." },
    ],
  },
  {
    titulo: "Permanencia y cancelación",
    items: [
      { texto: "Permanencia mínima de 3 meses.", planes: ["arranque"] },
      { texto: "Permanencia mínima de 12 meses, porque el plan incluye litigio.", planes: CON_LITIGIO },
      { texto: CANCELAR_2_MESES },
      { texto: ANUAL_SIN_DEVOLUCION },
      {
        texto: "Si cancelas o dejas de pagar antes de tiempo, pagas el litigio ya trabajado según la etapa en que va, o los meses que faltan del plan, lo que sea menor. Si no se paga, la firma renuncia al patrocinio del caso, con aviso previo.",
        planes: CON_LITIGIO,
      },
      { texto: "Si cancelas antes de 12 meses, pagas a precio normal la marca que ya usaste.", planes: ["pyme"] },
      { texto: "Si cancelas antes de 12 meses, pagas a precio normal las marcas y la sociedad que ya usaste.", planes: ["empresa"] },
      { texto: "Si al cancelar tienes asuntos abiertos del plan, la firma deja de atenderlos cuando termina el plan y debes nombrar a otro abogado antes de esa fecha. Hasta entonces cuidamos tus plazos y te entregamos tu expediente.", planes: ["arranque"] },
      { texto: "Si al cancelar tienes litigios u otros asuntos abiertos del plan, la firma deja de atenderlos cuando termina el plan y debes nombrar a otro abogado antes de esa fecha. Hasta entonces cuidamos tus plazos, te entregamos tu expediente y, si hay un juicio en curso, avisamos al tribunal.", planes: CON_LITIGIO },
    ],
  },
];

/** Lista completa de restricciones de un plan, por secciones, solo con lo que le aplica. */
export function terminosDelPlan(slug: PlanSlug) {
  return SECCIONES.filter((s) => (s.planes ?? TODOS).includes(slug))
    .map((s) => ({ titulo: s.titulo, items: s.items.filter((i) => (i.planes ?? TODOS).includes(slug)).map((i) => i.texto) }))
    .filter((s) => s.items.length > 0);
}
