/**
 * Términos y condiciones y Política de privacidad de la plataforma (nombre en src/lib/brand.ts).
 *
 * BORRADOR redactado a partir de lo que hace hoy la plataforma. Pablo (abogado de la firma) valida
 * todo el contenido legal. Los puntos marcados con `pendiente` son decisiones suyas y se muestran
 * en la página con un recuadro "Por decidir" mientras LEGAL_DRAFT sea true.
 *
 * Al cambiar el texto de forma relevante, sube la versión: las aceptaciones guardan la versión
 * que el cliente aceptó (tabla legal_acceptances).
 */

import { BRAND } from "@/lib/brand";

export const LEGAL_DRAFT = true;
export const TERMS_VERSION = "borrador-2026-12-21f";
export const PRIVACY_VERSION = "borrador-2026-12-21f";
export const LEGAL_UPDATED = "21 de diciembre de 2026";

export type LegalSection = {
  id: string;
  title: string;
  body: string[];
  list?: string[];
  /** Decisión pendiente de la firma; se muestra solo en borrador. */
  pending?: string;
};

export type LegalDoc = { title: string; intro: string[]; sections: LegalSection[] };

export const TERMINOS: LegalDoc = {
  title: "Términos y condiciones",
  intro: [
    `Estos términos explican cómo funciona ${BRAND}, qué puedes esperar de nosotros y qué esperamos de ti. Al crear tu cuenta, pedir un servicio, pagar o contratar un plan, aceptas estos términos y la Política de privacidad.`,
    "Los escribimos en lenguaje sencillo. Si algo no queda claro, escríbenos antes de contratar.",
  ],
  sections: [
    {
      id: "quienes-somos",
      title: "1. Quiénes somos",
      body: [
        `${BRAND} es una plataforma en línea para pedir y dar seguimiento a servicios legales en Guatemala. Los servicios los prestan abogados y notarios colegiados activos, que revisan cada solicitud antes de iniciar.`,
      ],
      pending:
        "Definir quién presta el servicio y factura: la firma, una sociedad operadora de la marca o ambas. Agregar razón social, NIT, domicilio y correo oficial.",
    },
    {
      id: "plataforma",
      title: "2. Qué es y qué no es la plataforma",
      body: [
        "La plataforma te permite ver el catálogo de servicios con sus precios, cotizar, crear tu cuenta, entregar los datos que necesitamos, pagar con tarjeta y seguir el avance de tu trámite desde tu portal.",
        "La información general del sitio (descripciones, guías, preguntas frecuentes, el buscador \"¿Qué necesitas?\") es orientativa y no es asesoría legal para tu caso. La asesoría empieza cuando un abogado revisa tu solicitud y la acepta.",
      ],
    },
    {
      id: "cuenta",
      title: "3. Tu cuenta",
      list: [
        "Debes ser mayor de edad y tener capacidad para contratar. Si actúas por una empresa, declaras que tienes facultades para representarla.",
        "Los datos que nos des deben ser ciertos, completos y actuales. Un dato incorrecto puede retrasar o invalidar un trámite.",
        "Cuida tu contraseña. Puedes activar la verificación en dos pasos. Lo que se haga desde tu cuenta se entiende hecho por ti, salvo que nos avises de un uso no autorizado.",
      ],
      body: [],
    },
    {
      id: "como-contratas",
      title: "4. Cómo contratas un servicio",
      list: [
        "Eliges el servicio y respondes las preguntas del cotizador. El precio que ves es indicativo.",
        "Envías tu solicitud y, si el servicio lo pide, completas el formulario de requisitos. En este paso todavía no pagas nada.",
        "Un abogado se pone en contacto contigo, revisa tu caso y te confirma el alcance y el precio final. Si el caso es distinto de lo que muestra la cotización, te propone el ajuste antes de cobrar.",
        "Cuando estás de acuerdo, el abogado te envía el cobro y pagas desde tu portal. El trabajo inicia cuando tenemos tus datos completos y el pago.",
        "Sigues el avance por fases en tu portal y recibes avisos por correo.",
      ],
      body: [
        "Un abogado se pondrá en contacto contigo en menos de 24 horas. Ese plazo es para el primer contacto, no para terminar el trámite.",
      ],
      pending:
        "Confirmar si las 24 horas son hábiles o corridas, y si aplican fines de semana y feriados.",
    },
    {
      id: "precios",
      title: "5. Precios, honorarios y costos oficiales",
      body: [
        "Cada servicio muestra los honorarios de la firma más IVA. Los costos oficiales (aranceles de registros, timbres fiscales y notariales, impuestos, publicaciones, gastos judiciales y similares) no son honorarios: se pagan aparte, según las tarifas vigentes de cada entidad.",
        "En la ficha de cada servicio mostramos una estimación de esos costos oficiales y su fuente. Los que no estén incluidos en tu pago se cobran al costo, con su comprobante. Si una entidad cambia sus tarifas, pagas la tarifa vigente el día del trámite.",
        "Si al revisar tu caso resulta más complejo que lo que indicaste (más partes, más páginas, más bienes, urgencia), te avisamos y te pedimos autorización antes de cobrar cualquier diferencia.",
      ],
      pending:
        "Confirmar cómo se cobran los costos oficiales: hoy el sitio dice \"al costo, con su comprobante\". Definir si la firma los adelanta o si se pide un depósito antes de pagarlos. Revisar que los honorarios de servicios de abogado (no notariales) no queden por debajo del arancel (Decreto 111-96, artículo 1).",
    },
    {
      id: "pagos",
      title: "6. Pagos",
      list: [
        `Pagas con tarjeta a través de una pasarela de pago. ${BRAND} no guarda el número de tu tarjeta.`,
        "Pagas el 100 % del servicio cuando el abogado te confirma el alcance y te envía el cobro, nunca antes. Con tarjeta de crédito puedes elegir cuotas (3, 6, 12, 18 o 24), según lo que ofrezca tu banco.",
        "Si pagas en cuotas, el plan de cuotas es un acuerdo entre tú y tu banco: para nosotros el servicio queda pagado completo.",
        "Te enviamos la factura electrónica por el monto de los honorarios.",
      ],
      body: [],
      pending:
        "Confirmar la pasarela (recomendada: Recurrente), cómo se emite la factura (FEL) y si se aceptan transferencias o depósitos.",
    },
    {
      id: "reembolsos",
      title: "7. Cancelaciones y reembolsos",
      body: [
        "Mientras no hayas pagado, puedes cancelar tu solicitud sin ningún costo.",
        "Si ya pagaste y el abogado aún no empieza a trabajar, te devolvemos lo pagado.",
        "Una vez iniciado el trabajo, lo ya realizado y los costos oficiales ya pagados a terceros no son reembolsables.",
      ],
      pending:
        "Definir la política de reembolso: porcentaje que se devuelve por fase (por ejemplo, antes de redactar, después del borrador, después de la firma), plazo para pedirlo y forma de devolución.",
    },
    {
      id: "planes",
      title: "8. Planes",
      list: [
        "Cada plan incluye una cantidad de servicios por mes o por año (cupos), descritos en la página del plan junto con sus restricciones.",
        "Puedes pagar el plan cada mes o una vez al año. El pago anual equivale a 10 mensualidades: dos meses gratis.",
        "El cupo de documentos es uno solo y lo puedes usar en contratos simples, pagarés, revisiones de contratos, cartas y legalizaciones. Las actas y los nombramientos entran en el cupo solo en los planes Pyme y Empresa.",
        "El análisis de un conflicto usa una de tus asesorías del plan.",
        "Los documentos que pasen de tu cupo se cobran aparte, al precio publicado en la página del plan.",
        "Los planes cubren solo honorarios y asesoría. Los gastos (registros, timbres, publicaciones, aranceles, notificaciones, impuestos y pagos a terceros) nunca están incluidos y se pagan aparte, al costo.",
        "Lo que no uses en el período no se acumula ni se reembolsa.",
        "Lo que el plan no incluye se cotiza aparte, con los precios del catálogo o los que acordemos.",
        "Las reuniones son virtuales. En los planes que lo indican, pueden ser presenciales según disponibilidad.",
        "En litigio, el plan cubre lo que indica la sección 9. El resto del proceso se cotiza aparte.",
        "El plan se cobra a la misma tarjeta cada mes o cada año, según la forma de pago que elijas.",
      ],
      body: [],
    },
    {
      id: "cancelacion-planes",
      title: "9. Permanencia, cancelación y pagos atrasados de los planes",
      list: [
        "Los planes que incluyen litigio tienen una permanencia mínima de 12 meses.",
        "El litigio incluido en un plan cubre solo casos sencillos de cobro, desocupación, laborales y civiles, hasta 40 horas de trabajo por litigio y hasta la sentencia de primera instancia.",
        "Ningún caso queda incluido en el plan hasta que la firma lo evalúa y te lo confirma por escrito. Si por su valor (según el arancel) o por su complejidad supera lo que cubre el plan, te lo cotizamos antes de empezar.",
        "Quedan fuera del plan los asuntos penales, constitucionales, fiscales y administrativos, los arbitrajes y los casos con varias partes. Tampoco cubre conflictos que empezaron antes de contratar el plan.",
        "El litigio incluido está disponible después de 3 meses pagados del plan.",
        "Si cancelas un plan con litigio antes de los 12 meses, o dejas de pagarlo, pagas lo que sea menor: el litigio ya trabajado, según la etapa en que vaya, o las mensualidades que faltan para completar los 12 meses.",
        "Si ese monto no se paga, la firma puede renunciar al patrocinio del caso. Te avisa con anticipación razonable para que puedas nombrar a otro abogado, te entrega el expediente y avisa al tribunal, sin dejarte sin defensa.",
        "Si un cobro mensual no pasa, te avisamos y tienes 10 días para ponerte al día. Después se suspenden los servicios del plan hasta que pagues. Mientras tanto cuidamos los plazos de tus procesos, para no dejarte sin defensa de un día para otro.",
        "Cada persona o empresa, identificada por su NIT, puede tener un solo plan vigente. Si necesitas más servicios de los que cubre tu plan, puedes cambiar a un plan mayor o pagar lo adicional.",
        "Cancelar un plan y volver a contratarlo no reinicia los cupos anuales.",
        "Planes con pago mensual: para cancelar debes pedirlo con al menos 2 meses de aviso. El plan termina al cierre del primer mes del plan que se cumpla 2 meses o más después de tu solicitud, y esas mensualidades se cobran. En el plan Arranque, que tiene una permanencia mínima de 3 meses, termina en la fecha que llegue más tarde: ese aviso o el final del mes 3.",
        "Planes con pago anual: no hay devolución si cancelas. El plan sigue activo hasta que termina el año pagado y ya no se renueva.",
        "Cuando el plan termina, la firma deja de atender los litigios y demás asuntos que el plan cubría, y debes nombrar a otro abogado antes de esa fecha. Esos 2 meses de aviso son tu tiempo para hacerlo. Hasta entonces cuidamos los plazos de tus procesos. Te entregamos tu expediente y, si hay un juicio en curso, avisamos al tribunal, sin dejarte sin defensa. Los asuntos que pagaste aparte del plan no se afectan.",
      ],
      body: [],
      pending:
        "Confirmar los 10 días de gracia y cómo se valora el litigio ya trabajado en cada etapa. Validar qué exige la ley para que la firma deje la dirección de un proceso ya iniciado cuando termina el plan (avisos al tribunal y al cliente, y plazos).",
    },
    {
      id: "tu-parte",
      title: "10. Lo que necesitamos de ti",
      list: [
        "Entregar información y documentos ciertos, completos y a tiempo.",
        "Revisar los borradores que te enviamos y avisarnos si algo no es correcto.",
        "Firmar en la fecha y el lugar acordados. En documentos notariales te avisamos cuando estén \"listos para firma\" y coordinamos contigo lugar, fecha y quiénes firman. Lleva tu DPI o pasaporte vigente.",
        "Pagar los honorarios y los costos oficiales en los plazos acordados.",
      ],
      body: [
        "Los retrasos que dependan de ti o de una entidad pública (registros, SAT, juzgados) mueven las fechas estimadas. Te avisamos cuando haya un retraso.",
      ],
    },
    {
      id: "documentos-automaticos",
      title: "11. Documentos que preparamos con ayuda de herramientas",
      body: [
        "Para trabajar más rápido, algunos borradores se generan con plantillas de la firma y herramientas automatizadas a partir de los datos que nos das. Ningún documento se te entrega sin que un abogado lo haya revisado.",
        "Te entregamos los documentos finales en PDF o imagen. Las plantillas, formatos y editables de la firma son de su propiedad y no se entregan.",
      ],
      pending:
        "Confirmar si se informará expresamente cuando se use inteligencia artificial para redactar y con qué proveedor.",
    },
    {
      id: "confidencialidad",
      title: "12. Tus datos y la confidencialidad",
      list: [
        "Al usar la plataforma aceptas darnos tus datos y la información de tu caso, tuyos y a veces de terceros (socios, trabajadores, contrapartes). Si compartes datos de otras personas, confirmas que tienes su autorización o un motivo legítimo para hacerlo.",
        "Conoces y aceptas que tus datos e información son confidenciales, y así los trataremos. Están protegidos por el secreto profesional del abogado, también después de que termine el servicio. Solo los conocen el abogado asignado y el personal que lo apoya.",
        "Nos autorizas a usar tus datos para todo lo relacionado con los servicios que te prestamos, actuales o futuros: atender tu caso, preparar documentos, hacer trámites, darte seguimiento y ofrecerte otros servicios que te puedan servir. Puedes pedirnos en cualquier momento que no te enviemos ofertas.",
        "Nunca usamos tus datos para fines ajenos a tus servicios y no los vendemos.",
        "La confidencialidad tiene las excepciones que establece la ley. Por ejemplo, cuando lo ordena un juez o una autoridad competente, cuando aplican las obligaciones de prevención de lavado de dinero, o cuando un dato debe constar en un registro público para hacer tu trámite, como una escritura o una inscripción.",
        "Puedes retirar tus datos cuando quieras: pide que los eliminemos desde tu cuenta o por los medios de contacto. Si los datos son necesarios para un servicio en curso, retirarlos significa que no podremos continuar con ese servicio.",
        "Podemos eliminar de la plataforma tus datos y documentos sin previo aviso, por ejemplo cuando el servicio terminó o la cuenta está inactiva. Conservamos lo que la ley nos obliga a guardar y lo de un asunto en curso. Por eso te recomendamos guardar tu propia copia de los documentos que te entregamos.",
        "Antes de aceptar un caso revisamos que no tengamos un conflicto de interés.",
      ],
      body: [],
      pending:
        "Definir cuánto tiempo se conservan los datos después de terminar un servicio y cuándo se considera inactiva una cuenta. Confirmar qué obligaciones del Decreto 15-2026 aplican a la firma (debida diligencia y conservación de registros).",
    },
    {
      id: "responsabilidad",
      title: "13. Alcance y límites de responsabilidad",
      list: [
        "Cada servicio cubre lo que describe su ficha y lo que confirme el abogado. Lo que no está incluido se cotiza aparte.",
        "Ningún abogado puede garantizar el resultado de un juicio, de una inscripción o de una resolución de una autoridad. Nuestro compromiso es trabajar con diligencia y mantenerte informado.",
        "No respondemos por retrasos o rechazos que vengan de información incorrecta que nos diste, ni por decisiones o demoras de entidades públicas.",
        "La plataforma puede tener interrupciones por mantenimiento o fallas técnicas. Hacemos lo razonable para resolverlas pronto.",
        "Protegemos tu información con medidas de seguridad razonables: conexión cifrada, accesos por rol y verificación en dos pasos. Ningún sistema en internet es totalmente seguro. Salvo dolo o culpa grave de nuestra parte, no respondemos por daños causados por accesos no autorizados, ataques informáticos, fallas de proveedores (alojamiento, correo o pagos) ni por el uso de tu contraseña o de tu dispositivo por otra persona.",
        "Si ocurre un incidente de seguridad que afecte tus datos, te avisaremos y tomaremos medidas para contenerlo.",
        "Eres responsable de guardar copia de los documentos que nos entregas y de mantener tu correo y contraseña seguros.",
      ],
      body: [],
      pending:
        "Definir si se pone un tope a la responsabilidad (por ejemplo, el monto de honorarios pagados por ese servicio). Validar que la exclusión por incidentes de datos sea válida en Guatemala y si conviene un seguro de ciberriesgo.",
    },
    {
      id: "terminacion",
      title: "14. Cuándo podemos no aceptar o terminar un servicio",
      body: [
        "Podemos no aceptar una solicitud o terminar un servicio si hay conflicto de interés, si la información es falsa, si el trámite busca un fin ilícito, si no se cumplen los requisitos de identificación y debida diligencia, o si no se pagan los montos acordados. Si no aceptamos tu solicitud antes de empezar, te devolvemos lo pagado.",
      ],
      pending:
        "Confirmar las obligaciones de debida diligencia (conoce a tu cliente) que aplican a la firma.",
    },
    {
      id: "propiedad",
      title: "15. Propiedad del contenido",
      body: [
        `El nombre ${BRAND}, el diseño del sitio, los textos y las plantillas pertenecen a quien opera la plataforma. Los documentos que preparamos para ti puedes usarlos para el fin para el que se contrataron.`,
      ],
      pending:
        `El nombre ${BRAND} aún no está registrado como marca en Guatemala, y existe una solicitud de marca "LegalFix" en EE.UU. Confirmar quién es el titular y si se registra antes de lanzar.`,
    },
    {
      id: "cambios",
      title: "16. Cambios a estos términos",
      body: [
        "Podemos actualizar estos términos. Publicamos la fecha de la última versión arriba y, si el cambio es importante, te avisamos por correo o en tu portal. Los servicios ya contratados siguen con los términos que aceptaste al contratarlos.",
      ],
    },
    {
      id: "ley",
      title: "17. Ley aplicable y solución de controversias",
      body: [
        "Estos términos se rigen por las leyes de la República de Guatemala. Si surge un desacuerdo, primero buscaremos resolverlo de forma directa contigo.",
      ],
      pending:
        "Definir el mecanismo si no hay acuerdo: tribunales de la ciudad de Guatemala, arbitraje (y ante qué centro) o conciliación previa. Revisar si aplican reglas de protección al consumidor.",
    },
    {
      id: "contacto",
      title: "18. Contacto",
      body: ["Si tienes dudas sobre estos términos, escríbenos desde la página de contacto o desde tu portal."],
      pending: "Agregar el correo y el teléfono oficiales.",
    },
  ],
};

export const PRIVACIDAD: LegalDoc = {
  title: "Política de privacidad",
  intro: [
    `Esta política explica qué datos personales recogemos en ${BRAND}, para qué los usamos, con quién los compartimos y cómo puedes pedir que los corrijamos o eliminemos.`,
  ],
  sections: [
    {
      id: "responsable",
      title: "1. Quién es responsable de tus datos",
      body: [`El responsable de tus datos es quien opera ${BRAND} y presta los servicios legales.`],
      pending: "Agregar razón social, NIT, domicilio y un correo para temas de privacidad.",
    },
    {
      id: "que-datos",
      title: "2. Qué datos recogemos",
      list: [
        "Datos de cuenta: nombre, correo, teléfono y contraseña (guardada cifrada; nunca la vemos).",
        "Datos del servicio: lo que respondes en el cotizador y en los formularios de requisitos, por ejemplo DPI, NIT, direcciones, datos de socios, representantes, bienes, contratos o del conflicto.",
        "Documentos que subes: copias de DPI, escrituras, contratos, comprobantes y otros.",
        "Datos de terceros que nos das (socios, contrapartes, trabajadores, testigos). Al dárnoslos confirmas que puedes compartirlos con nosotros para este fin.",
        "Datos de pago: la pasarela procesa tu tarjeta. Nosotros solo vemos el resultado, el monto, la fecha y, a veces, los últimos 4 dígitos.",
        "Datos técnicos: registros de acceso, dirección IP, tipo de navegador y la fecha en que aceptaste estos documentos, para la seguridad de tu cuenta.",
      ],
      body: [],
    },
    {
      id: "para-que",
      title: "3. Para qué los usamos",
      list: [
        "Prestarte los servicios que nos pidas, ahora o en el futuro: revisar tu caso, preparar documentos, hacer trámites y representarte.",
        "Revisar que no tengamos conflicto de interés antes de aceptar tu caso.",
        "Cobrar, emitir facturas y llevar la contabilidad.",
        "Enviarte avisos sobre tu trámite, tu plan y tu cuenta.",
        "Cumplir obligaciones legales, incluidas las de identificación del cliente.",
        "Ofrecerte otros servicios relacionados con tu caso o tu empresa. Puedes pedir que no te enviemos ofertas.",
        "Mejorar la plataforma con datos agregados que no te identifican.",
      ],
      body: [
        "Al aceptar esta política autorizas estos usos. Los necesarios para prestarte el servicio no se pueden quitar mientras el servicio siga activo.",
        "Tus datos son confidenciales y están protegidos por el secreto profesional. No los usamos para fines ajenos a tus servicios ni los vendemos.",
      ],
    },
    {
      id: "con-quien",
      title: "4. Con quién los compartimos",
      list: [
        "Con el abogado asignado a tu caso y el personal que lo apoya. Cada abogado solo ve los casos que tiene asignados.",
        "Con las entidades ante las que hacemos tu trámite (por ejemplo, Registro Mercantil, Registro de la Propiedad, Registro de la Propiedad Intelectual, SAT, IGSS o juzgados), solo con lo que el trámite requiere.",
        "Con proveedores que nos ayudan a operar: alojamiento del sitio y la base de datos, almacenamiento de documentos, envío de correos y pasarela de pago. Solo reciben lo necesario para su función.",
        "Con autoridades, cuando la ley o una orden competente lo exijan.",
      ],
      body: [],
      pending:
        "Confirmar la lista de proveedores (previstos: Vercel, Neon, Resend y Recurrente) e indicar que algunos guardan datos fuera de Guatemala.",
    },
    {
      id: "seguridad",
      title: "5. Cómo los protegemos",
      list: [
        "Conexión cifrada (HTTPS) en todo el sitio.",
        "Contraseñas cifradas y verificación en dos pasos opcional para clientes y obligatoria para el equipo de la firma.",
        "Acceso por roles: cada abogado ve solo sus casos, y los cambios importantes quedan registrados con el nombre de quien los hizo.",
        "Los documentos se guardan en almacenamiento privado y solo se descargan con tu sesión.",
      ],
      body: [
        "Ningún sistema en internet es totalmente seguro. Si ocurre un incidente que afecte tus datos, te avisaremos y tomaremos medidas para contenerlo. Los límites de nuestra responsabilidad están en los Términos y condiciones.",
      ],
    },
    {
      id: "plazos",
      title: "6. Cuánto tiempo los guardamos",
      body: [
        "Guardamos tus datos mientras tengas la cuenta activa o un servicio en curso. Después podemos eliminarlos de la plataforma sin previo aviso, salvo lo que debamos conservar por obligaciones legales, fiscales o profesionales, como los documentos notariales y la facturación.",
      ],
      pending:
        "Definir los plazos de conservación (por ejemplo, de expedientes, documentos notariales y facturación).",
    },
    {
      id: "derechos",
      title: "7. Tus derechos",
      body: [
        "Puedes pedirnos ver tus datos, corregirlos, actualizarlos o retirarlos cuando quieras, y pedir que no te enviemos ofertas. Atendemos tu pedido en un plazo razonable.",
        "Si retiras datos necesarios para un servicio en curso, no podremos continuarlo. Algunos datos no se pueden eliminar porque la ley nos obliga a guardarlos o porque ya constan en un registro público. Si es así, te lo explicamos.",
      ],
      pending: "Definir el plazo de respuesta y el canal para estos pedidos, y validar el marco legal aplicable en Guatemala.",
    },
    {
      id: "cookies",
      title: "8. Cookies",
      body: [
        "Usamos solo las cookies necesarias para mantener tu sesión iniciada y proteger tu cuenta. Hoy no usamos cookies de publicidad ni de seguimiento de terceros.",
      ],
    },
    {
      id: "menores",
      title: "9. Menores de edad",
      body: [
        "La plataforma es para mayores de edad. Si un trámite involucra a un menor (por ejemplo, en temas de familia), sus datos los da su padre, madre o representante legal.",
      ],
    },
    {
      id: "cambios-privacidad",
      title: "10. Cambios a esta política",
      body: [
        "Si cambiamos esta política, publicamos la nueva fecha arriba y te avisamos si el cambio es importante.",
      ],
    },
  ],
};
