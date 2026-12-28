/**
 * "¿De qué se trata?": explicación breve de cada contrato y sus elementos principales, en lenguaje sencillo.
 * Se muestra en la ficha del servicio. BORRADOR por validar con la firma (pedido de Pablo, 17 dic 2026).
 * Los elementos son lo mínimo que pedimos en el formulario para redactar; el abogado puede pedir más.
 */
export type Explicacion = { que: string; elementos: string[] };

const partes = "Partes: nombre y DPI de cada persona; si es empresa, su representante, nombramiento y patente";
const pago = "Precio o monto, y cómo, cuándo y dónde se paga";
const plazo = "Plazo o duración, y cómo se termina";

export const EXPLICACIONES: Record<string, Explicacion> = {
  /* --- Contratos mercantiles --- */
  "compraventa-mercantil": {
    que: "Una empresa vende mercadería o bienes a otra como parte de su negocio. Fija qué se vende, el precio, cuándo y dónde se entrega y quién corre con los riesgos del transporte.",
    elementos: [partes, "Productos, cantidades y calidad", pago, "Lugar, fecha y forma de entrega", "Garantías, devoluciones y multas por atraso"],
  },
  "contrato-de-suministro": {
    que: "Un proveedor se compromete a entregar productos o servicios de forma periódica (cada semana, cada mes) a cambio de un precio por entrega.",
    elementos: [partes, "Qué se suministra y cada cuánto", "Precio por entrega y si se ajusta", "Pedidos mínimos o máximos", plazo, "Exclusividad"],
  },
  "contrato-de-consignacion": {
    que: "Entregas mercadería a otro para que la venda; te paga lo vendido (menos su comisión) y te devuelve lo que no vendió.",
    elementos: [partes, "Mercadería que se entrega y su valor", "Precio de venta y comisión", "Cada cuánto se liquida y se devuelve lo no vendido", "Quién responde por pérdida o daño"],
  },
  "contrato-de-distribucion": {
    que: "Un distribuidor compra tus productos para revenderlos en una zona, con las reglas de precio, metas y exclusividad que acuerden.",
    elementos: [partes, "Productos y territorio", "Exclusividad y metas de venta", "Precios y descuentos al distribuidor", plazo, "Uso de la marca"],
  },
  "contrato-de-agencia-o-representacion-comercial": {
    que: "Un agente promueve o vende tus productos en tu nombre a cambio de una comisión, sin comprarlos para sí.",
    elementos: [partes, "Productos y territorio", "Comisión y cuándo se paga", "Exclusividad y metas", plazo],
  },
  "contrato-de-franquicia": {
    que: "El dueño de una marca y un modelo de negocio (franquiciante) permite que otro (franquiciado) lo use a cambio de una cuota inicial y regalías, siguiendo sus estándares.",
    elementos: [partes, "Marca y su registro", "Territorio y exclusividad", "Cuota inicial, regalías y fondo de publicidad", "Lo que entrega el franquiciante (manual, capacitación, proveedores)", plazo + ", renovación y no competencia"],
  },
  "contrato-de-transporte": {
    que: "Un transportista se obliga a llevar mercadería o personas de un lugar a otro por un precio (flete).",
    elementos: [partes, "Qué se transporta, origen y destino", "Flete y forma de pago", "Plazo de entrega", "Responsabilidad por daños o pérdida y seguro"],
  },
  "contrato-de-deposito-mercantil-o-almacenaje": {
    que: "Una empresa guarda y cuida mercadería ajena en su bodega a cambio de una tarifa, y la devuelve cuando se la pidan.",
    elementos: [partes, "Mercadería y su valor", "Bodega y condiciones de cuidado", "Tarifa y seguro", plazo],
  },
  "contrato-de-desarrollo-de-software-o-servicios-tecnologicos": {
    que: "Un desarrollador crea un programa, una app o un servicio tecnológico para un cliente, con entregables y fechas.",
    elementos: [partes, "Qué se desarrolla y entregables con fechas", pago + " (por hitos)", "De quién es el código y la propiedad intelectual", "Garantía, soporte y confidencialidad"],
  },
  "terminos-y-condiciones-para-venta-en-linea": {
    que: "Las reglas que aceptan tus clientes al comprar en tu tienda en línea: precios, envíos, cambios, devoluciones y uso de sus datos.",
    elementos: ["Datos de tu empresa", "Qué vendes y a quién", "Medios de pago", "Envíos, cambios y devoluciones", "Uso de datos personales"],
  },
  "acuerdo-de-confidencialidad": {
    que: "Las partes se obligan a no revelar ni usar la información que se comparten, salvo para el fin acordado.",
    elementos: [partes, "Qué información se protege", "Si protege a una parte o a las dos", "Cuánto tiempo dura la obligación", "Multa o consecuencia si se incumple"],
  },
  "contrato-de-participacion-cuentas-en-participacion": {
    que: "Alguien aporta dinero o bienes a tu negocio y comparten ganancias y pérdidas, sin formar una sociedad nueva.",
    elementos: [partes, "Aporte del partícipe", "Negocio en que participa", "Cómo se reparten ganancias y pérdidas", "Rendición de cuentas", plazo],
  },
  "otro-contrato-mercantil": {
    que: "Cualquier otro contrato entre empresas. Cuéntanos qué necesitas y el abogado define su estructura.",
    elementos: [partes, "Qué se acuerda", pago, plazo],
  },
  pagare: {
    que: "Documento por el que una persona promete pagar una suma en una fecha. Se puede cobrar en juicio ejecutivo y no se inscribe en ningún registro.",
    elementos: [partes, "De qué se trata la deuda", "Monto y vencimiento o plan de pagos", "Si es libre de protesto", "Intereses, mora y lugar de pago", "Aval, si lo hay"],
  },
  "letra-de-cambio": {
    que: "Orden de pagar una suma a una persona en una fecha. Se usa mucho en ventas al crédito y no se inscribe en ningún registro.",
    elementos: [partes, "Monto y vencimiento", "Lugar de pago", "Si es libre de protesto", "Aval, si lo hay"],
  },

  /* --- Contratos civiles --- */
  "compraventa-de-inmueble": {
    que: "El dueño de un inmueble lo vende y lo traspasa al comprador por un precio. Se hace en escritura pública y se inscribe en el Registro General de la Propiedad.",
    elementos: [partes + " (y cónyuge, si aplica)", "Finca, folio y libro del inmueble y su ubicación", "Precio, forma, tiempo y lugar de pago", "Si tiene hipotecas o anotaciones", "Fecha de entrega", "IUSI al día"],
  },
  "promesa-de-compraventa-de-inmueble": {
    que: "Las partes se comprometen a firmar la compraventa más adelante, en un plazo y con un precio fijos. Suele llevar arras (dinero en señal).",
    elementos: [partes, "Finca, folio y libro del inmueble", "Precio y forma de pago", "Arras y si se descuentan del precio", "Plazo para firmar la compraventa", "Qué pasa si alguien no cumple"],
  },
  "contrato-de-arrendamiento-local-oficina-o-vivienda": {
    que: "El dueño (arrendante) da el uso de un inmueble a otro (arrendatario) a cambio de una renta mensual.",
    elementos: [partes, "Inmueble, su finca, folio y libro y su destino (vivienda, comercio, oficina)", "Renta, depósito e incremento", plazo + " (fijo o no)", "Quién paga servicios, mantenimiento y reparaciones", "Fiador, si lo hay"],
  },
  "permuta-de-inmueble": {
    que: "Dos personas intercambian bienes (por ejemplo, un inmueble por otro), y si valen distinto se paga la diferencia.",
    elementos: [partes, "Bienes que se intercambian, con su finca, folio y libro", "Valor de cada bien y diferencia en dinero", "Fecha de entrega"],
  },
  "contrato-de-opcion-de-compra": {
    que: "El dueño da a otro el derecho exclusivo de comprar un bien a un precio fijo durante un plazo. Si no lo ejerce a tiempo, el derecho se pierde.",
    elementos: [partes, "Bien y sus datos de registro", "Precio de compra", "Plazo para decidir", "Pago por la opción (prima), si lo hay"],
  },
  "usufructo-uso-o-habitacion": {
    que: "El dueño conserva la propiedad, pero otra persona puede usar el bien (y, en el usufructo, quedarse con sus frutos o rentas) por un tiempo o de por vida.",
    elementos: [partes, "Bien y su finca, folio y libro", "Qué derecho se da", "Plazo o si es vitalicio", "Si es gratuito o se paga"],
  },
  "constitucion-de-servidumbre": {
    que: "Una finca da a otra un servicio permanente, como el paso de personas o vehículos, o el paso de agua. Se inscribe en el Registro de la Propiedad.",
    elementos: [partes, "Finca que da el servicio y finca que se beneficia (finca, folio y libro)", "Tipo de servidumbre, ubicación y medidas", "Si se paga algo a cambio"],
  },
  "contrato-de-obra": {
    que: "Un contratista se compromete a construir o hacer una obra por un precio, con plazo y especificaciones.",
    elementos: [partes, "Tipo de obra, ubicación y planos", "Precio, anticipo y pagos por avance", "Plazo y multa por atraso", "Quién pone los materiales y garantías de la obra"],
  },
  "contrato-de-prestacion-de-servicios": {
    que: "Una persona o empresa presta un servicio profesional o técnico a otra por un honorario, sin relación laboral.",
    elementos: [partes, "Servicio, entregables y horario si aplica", "Honorarios y forma de pago", plazo, "Confidencialidad y propiedad del trabajo"],
  },
  "compraventa-de-vehiculo": {
    que: "El dueño de un vehículo lo vende al comprador por un precio; luego se hace el traspaso ante la SAT.",
    elementos: [partes, "Marca, línea, modelo, placa, chasis o VIN y motor", "Tarjeta de circulación y título", "Precio y forma de pago", "Si tiene prenda, embargo o multas"],
  },
  "comodato-prestamo-de-uso-de-un-bien": {
    que: "Se presta un bien gratis para que otro lo use y lo devuelva igual al terminar.",
    elementos: [partes, "Bien que se presta", "Para qué se puede usar", plazo, "Quién paga el mantenimiento"],
  },
  "capitulaciones-matrimoniales": {
    que: "Antes o durante el matrimonio, la pareja decide cómo se manejan sus bienes: comunidad absoluta, separación absoluta o comunidad de gananciales.",
    elementos: ["Nombre y DPI de los dos", "Régimen que quieren", "Bienes de cada uno", "Fecha del matrimonio"],
  },
  "cesion-de-derechos-hereditarios-posesorios-o-litigiosos": {
    que: "Se traspasa a otra persona un derecho que se tiene sobre una herencia, la posesión de un bien o un juicio.",
    elementos: [partes, "Qué derecho se cede y su origen (herencia, bien o expediente)", "Precio o si es gratuita"],
  },
  "transaccion-o-finiquito": {
    que: "Las partes terminan un conflicto (o evitan un juicio) haciéndose concesiones, y se dan por satisfechas.",
    elementos: [partes, "Conflicto que se resuelve y si hay juicio", "Qué da o hace cada parte", "Plazo para cumplir"],
  },
  "otro-contrato-civil": {
    que: "Cualquier otro contrato entre personas. Cuéntanos qué necesitas y el abogado define su estructura.",
    elementos: [partes, "Qué se acuerda", pago, plazo],
  },
  "mandato-especial": {
    que: "Das poder a otra persona para un acto específico en tu nombre: vender un inmueble, firmar un contrato, hacer un trámite.",
    elementos: ["Quién da el poder (DPI o nombramiento)", "Quién lo recibe (DPI)", "Para qué acto exactamente", "Plazo y si se puede delegar"],
  },
  "mandato-general-o-judicial-con-representacion": {
    que: "Das poder amplio a otra persona para administrar tus bienes o negocios, o para actuar en juicios, en tu nombre. Se inscribe en el Archivo General de Protocolos.",
    elementos: ["Quién da el poder (DPI o nombramiento)", "Quién lo recibe (DPI)", "Facultades que se dan", "Plazo"],
  },
  "revocatoria-de-mandato": {
    que: "Dejas sin efecto un poder que ya habías dado.",
    elementos: ["Quién dio el poder (DPI)", "El mandato que se revoca y su número de registro", "A quién hay que avisarle"],
  },

  /* --- Bancario: créditos, garantías y financiamiento --- */
  "contrato-de-prestamo-o-mutuo-con-garantia": {
    que: "Una persona presta dinero a otra, que se obliga a devolverlo con intereses en un plazo, con una garantía (hipoteca, prenda o fianza).",
    elementos: [partes, "Monto, plazo e interés", "Plan de pagos y mora", "Garantía y sus datos", "Qué pasa si no se paga"],
  },
  "reconocimiento-de-deuda": {
    que: "El deudor acepta por escrito que debe una suma y cómo la va a pagar. Da un documento claro para cobrar si no paga.",
    elementos: [partes, "Origen y monto de la deuda", "Plan de pagos, intereses y mora", "Garantía, si la hay"],
  },
  "convenio-de-reestructuracion-de-deuda": {
    que: "Acreedor y deudor cambian las condiciones de una deuda que ya existe: nuevo plazo, nuevas cuotas o nuevas garantías.",
    elementos: [partes, "Deuda original y saldo", "Nuevas condiciones de pago", "Garantías"],
  },
  "cesion-de-creditos": {
    que: "Traspasas a otra persona tu derecho de cobrar una deuda; al deudor se le avisa para que pague al nuevo acreedor.",
    elementos: [partes, "Crédito que se cede: deudor, monto y documento", "Precio de la cesión", "Aviso al deudor"],
  },
  "contrato-de-prenda": {
    que: "Un bien mueble (vehículo, maquinaria, mercadería) queda como garantía de una deuda; si no se paga, el acreedor puede ejecutarlo.",
    elementos: [partes, "Bien que se da en prenda, su valor y documentos", "Deuda que garantiza", "Quién conserva el bien"],
  },
  "contrato-de-hipoteca": {
    que: "Un inmueble queda como garantía de una deuda y se inscribe en el Registro de la Propiedad; si no se paga, el acreedor puede rematarlo.",
    elementos: [partes, "Inmueble: finca, folio y libro", "Deuda que garantiza: monto, plazo e interés", "Seguro y avalúo, si aplica"],
  },
  "contrato-de-fianza": {
    que: "Un fiador se obliga a pagar si el deudor no paga.",
    elementos: [partes + " (deudor, acreedor y fiador)", "Obligación que se garantiza y monto máximo", "Si el fiador responde igual que el deudor (solidaria)"],
  },
  "contrato-de-apertura-de-credito": {
    que: "Un acreedor pone a disposición del deudor una suma máxima que puede usar cuando la necesite, con intereses sobre lo que use.",
    elementos: [partes, "Monto máximo y plazo", "Tasa de interés y comisiones", "Garantía"],
  },
  "cancelacion-o-liberacion-de-hipoteca-o-prenda": {
    que: "La deuda ya se pagó y hay que liberar el bien de la garantía en el registro.",
    elementos: ["Acreedor y deudor", "Datos registrales de la garantía", "Constancia de pago o finiquito"],
  },
  "contrato-de-leasing-arrendamiento-financiero": {
    que: "Usas un bien (vehículo, maquinaria) pagando cuotas, y al final puedes comprarlo por un valor residual.",
    elementos: [partes, "Bien y su valor", "Cuotas y plazo", "Valor residual para comprarlo", "Seguro y mantenimiento"],
  },
  "contrato-de-factoraje": {
    que: "Vendes tus facturas por cobrar a una empresa que te adelanta el dinero con un descuento.",
    elementos: [partes, "Facturas que se ceden", "Descuento o comisión", "Si respondes si el cliente no paga (con o sin recurso)"],
  },
  "contrato-de-fideicomiso": {
    que: "Entregas bienes a un fiduciario (un banco autorizado) para que los administre o los guarde como garantía, a favor de un beneficiario.",
    elementos: ["Fideicomitente, fiduciario y fideicomisario", "Bienes que se entregan", "Para qué es el fideicomiso", plazo],
  },
  "carta-de-credito-importacion-o-exportacion": {
    que: "Un banco garantiza el pago al vendedor extranjero cuando este entrega los documentos de embarque acordados.",
    elementos: ["Comprador, vendedor y bancos", "Mercadería, monto y país", "Documentos de embarque y términos de entrega (Incoterm)"],
  },

  /* --- Laboral --- */
  "contrato-individual-de-trabajo": {
    que: "Fija la relación entre patrono y trabajador: puesto, salario, jornada y duración. Por regla general debe constar por escrito.",
    elementos: ["Patrono y trabajador con su DPI", "Puesto y funciones", "Salario y forma de pago", "Jornada y horario", "Fecha de inicio y si es por tiempo indefinido o fijo", "Lugar de trabajo"],
  },
  "finiquito-laboral": {
    que: "Documento con el que patrono y trabajador hacen constar que terminó la relación y que se pagaron las prestaciones.",
    elementos: ["Patrono y trabajador con su DPI", "Fechas de inicio y fin", "Motivo del fin", "Lo que se paga (indemnización, aguinaldo, bono 14, vacaciones)"],
  },
  "reglamento-interior-de-trabajo": {
    que: "Las reglas internas de tu empresa: horarios, permisos, disciplina y sanciones. Se aprueba ante la Inspección General de Trabajo.",
    elementos: ["Datos de la empresa", "Horarios y turnos", "Permisos y ausencias", "Faltas y sanciones"],
  },
  "acta-administrativa-laboral-llamada-de-atencion-o-sancion": {
    que: "Deja constancia escrita de una falta del trabajador y de la llamada de atención o sanción.",
    elementos: ["Patrono y trabajador", "Qué pasó y cuándo", "Testigos", "Sanción"],
  },

  /* --- Corporativo transaccional y socios --- */
  "acuerdo-de-accionistas": {
    que: "Contrato privado entre los accionistas que complementa la escritura social. Regula cómo se toman las decisiones, quién integra la administración, cómo se venden o transmiten las acciones, qué pasa si un socio quiere salir y cómo se resuelven los empates o conflictos.",
    elementos: [
      "Sociedad y accionistas con su porcentaje",
      "Venta de acciones: derecho de preferencia, acompañamiento (tag-along) y arrastre (drag-along)",
      "Quién integra el consejo y decisiones que requieren mayoría especial",
      "Reparto de utilidades",
      "No competencia y confidencialidad",
      "Qué hacer en caso de empate o conflicto",
    ],
  },
  "contrato-de-compraventa-de-acciones-o-de-una-empresa": {
    que: "Compra o venta de las acciones de una sociedad (o de un negocio completo), con precio, garantías del vendedor y condiciones para cerrar.",
    elementos: [partes, "Acciones o activos que se venden", "Precio y forma de pago", "Garantías del vendedor y ajustes de precio", "Condiciones para el cierre"],
  },
  "carta-de-intencion-loi-o-term-sheet": {
    que: "Documento previo que resume los puntos básicos de un negocio antes del contrato final: precio, plazos, exclusividad y confidencialidad.",
    elementos: [partes, "Tipo de operación y valor", "Si es obligatoria o no", "Exclusividad y confidencialidad"],
  },
  "joint-venture-o-alianza-estrategica": {
    que: "Dos o más empresas se unen para un proyecto común, compartiendo aportes, decisiones y resultados.",
    elementos: [partes, "Proyecto y aporte de cada una", "Cómo se toman las decisiones", "Reparto de resultados", plazo + " y salida"],
  },
};
