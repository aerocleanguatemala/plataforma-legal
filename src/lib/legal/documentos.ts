/**
 * Términos y condiciones y Política de privacidad de ARCO.
 *
 * BORRADOR redactado a partir de lo que hace hoy la plataforma. Pablo (abogado de la firma) valida
 * todo el contenido legal. Los puntos marcados con `pendiente` son decisiones suyas y se muestran
 * en la página con un recuadro "Por decidir" mientras LEGAL_DRAFT sea true.
 *
 * Al cambiar el texto de forma relevante, sube la versión: las aceptaciones guardan la versión
 * que el cliente aceptó (tabla legal_acceptances).
 */

export const LEGAL_DRAFT = true;
export const TERMS_VERSION = "borrador-2026-12-21";
export const PRIVACY_VERSION = "borrador-2026-12-21";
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
    "Estos términos explican cómo funciona ARCO, qué puedes esperar de nosotros y qué esperamos de ti. Al crear tu cuenta, pedir un servicio, pagar o contratar un plan, aceptas estos términos y la Política de privacidad.",
    "Los escribimos en lenguaje sencillo. Si algo no queda claro, escríbenos antes de contratar.",
  ],
  sections: [
    {
      id: "quienes-somos",
      title: "1. Quiénes somos",
      body: [
        "ARCO es una plataforma en línea para pedir y dar seguimiento a servicios legales en Guatemala. Los servicios los prestan abogados y notarios colegiados activos, que revisan cada solicitud antes de iniciar.",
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
        "Confirmar cómo se cobran los costos oficiales: hoy el sitio dice \"al costo, con su comprobante\". Definir si la firma los adelanta o si se pide un depósito antes de pagarlos.",
    },
    {
      id: "pagos",
      title: "6. Pagos",
      list: [
        "Pagas con tarjeta a través de una pasarela de pago. ARCO no guarda el número de tu tarjeta.",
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
      title: "8. Planes mensuales",
      list: [
        "Cada plan incluye una cantidad de servicios por mes o por año (créditos), descritos en la página del plan junto con sus restricciones.",
        "Los planes cubren solo honorarios y asesoría. Los gastos (registros, timbres, publicaciones, aranceles, notificaciones, impuestos y pagos a terceros) nunca están incluidos y se pagan aparte, al costo.",
        "Lo que no uses en el período no se acumula ni se reembolsa.",
        "Lo que el plan no incluye se cotiza aparte, con los precios del catálogo o los que acordemos.",
        "Las reuniones son virtuales. En los planes que lo indican, pueden ser presenciales según disponibilidad.",
        "En litigio, el plan cubre lo que indica su página. El resto del proceso se cotiza aparte.",
        "El plan se cobra cada mes a la misma tarjeta.",
      ],
      body: [],
      pending: "Confirmar si habrá pago anual con descuento.",
    },
    {
      id: "cancelacion-planes",
      title: "9. Permanencia, cancelación y pagos atrasados de los planes",
      list: [
        "Los planes que incluyen litigio tienen una permanencia mínima de 12 meses.",
        "Si cancelas un plan con litigio antes de los 12 meses, o dejas de pagarlo, pagas lo que sea menor: el litigio ya trabajado, según la etapa en que vaya, o las mensualidades que faltan para completar los 12 meses.",
        "Si ese monto no se paga, la firma renuncia al patrocinio del caso y te entrega el expediente, avisándote a ti y al tribunal.",
        "Si un cobro mensual no pasa, te avisamos y tienes 10 días para ponerte al día. Después se suspenden los servicios del plan hasta que pagues. Mientras tanto cuidamos los plazos de tus procesos, para no dejarte sin defensa de un día para otro.",
        "Los planes sin litigio tienen la permanencia mínima que indica su página. Después puedes cancelar cuando quieras, con aviso antes del siguiente cobro, y el plan sigue activo hasta el final del período ya pagado.",
      ],
      body: [],
      pending:
        "Confirmar los 10 días de gracia, la permanencia de los planes sin litigio (propuesta: 3 meses en Arranque) y cómo se valora el litigio ya trabajado en cada etapa.",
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
      title: "12. Confidencialidad",
      body: [
        "Para atender tu caso nos compartirás información confidencial y datos personales, tuyos y a veces de terceros (socios, trabajadores, contrapartes). Al aceptar estos términos nos autorizas a usar esa información para prestarte el servicio, como lo explica la Política de privacidad. Si compartes datos de otras personas, confirmas que tienes su autorización o un motivo legítimo para hacerlo.",
        "Todo lo que nos cuentas es confidencial. Solo lo conocen el abogado asignado a tu caso y el personal que lo apoya, y solo lo usamos para prestarte el servicio. Antes de aceptar un caso revisamos que no tengamos un conflicto de interés.",
        "La confidencialidad no impide que entreguemos información cuando la ley o una autoridad competente lo exijan.",
      ],
      pending:
        "Revisar el alcance del secreto profesional y las excepciones legales aplicables.",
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
        "La marca ARCO, el diseño del sitio, los textos y las plantillas son de sus titulares. Los documentos que preparamos para ti puedes usarlos para el fin para el que se contrataron.",
      ],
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
    "Esta política explica qué datos personales recogemos en ARCO, para qué los usamos, con quién los compartimos y cómo puedes pedir que los corrijamos o eliminemos.",
  ],
  sections: [
    {
      id: "responsable",
      title: "1. Quién es responsable de tus datos",
      body: ["El responsable de tus datos es quien opera ARCO y presta los servicios legales."],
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
        "Prestarte el servicio que pediste: revisar tu caso, preparar documentos, hacer trámites y representarte.",
        "Revisar que no tengamos conflicto de interés antes de aceptar tu caso.",
        "Cobrar, emitir facturas y llevar la contabilidad.",
        "Enviarte avisos sobre tu trámite, tu plan y tu cuenta.",
        "Cumplir obligaciones legales, incluidas las de identificación del cliente.",
        "Mejorar la plataforma con datos agregados que no te identifican.",
      ],
      body: [
        "Al aceptar esta política autorizas estos usos. Los necesarios para prestarte el servicio no se pueden quitar mientras el servicio siga activo.",
        "No vendemos tus datos. No te enviaremos publicidad sin tu permiso.",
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
        "Guardamos tus datos mientras tengas la cuenta activa y, después, el tiempo que exijan las obligaciones legales, fiscales y profesionales de la firma.",
      ],
      pending:
        "Definir los plazos de conservación (por ejemplo, de expedientes, documentos notariales y facturación).",
    },
    {
      id: "derechos",
      title: "7. Tus derechos",
      body: [
        "Puedes pedirnos ver tus datos, corregirlos, actualizarlos o eliminarlos, y retirar tu consentimiento para usos que no sean necesarios para el servicio. Atendemos tu pedido en un plazo razonable.",
        "Algunos datos no se pueden eliminar mientras haya un trámite en curso o mientras la ley nos obligue a guardarlos. Si es así, te lo explicamos.",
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
