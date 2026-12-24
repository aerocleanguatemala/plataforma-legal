import type { Field, IntakeForm } from "../types";
import { avisoTerceros, contraparteFields, documentosStep, onlyIf, otrosDocumentos, when, yesNo } from "../blocks";

/** Contratos, títulos de crédito y documentos de negociación e inversión. */

const tuPapel: Field = {
  kind: "text",
  key: "papel",
  label: "¿Cuál es tu papel en el contrato?",
  required: true,
  unsure: true,
  placeholder: "Ej.: arrendante, comprador, quien presta el servicio",
};

const quienFirma: Field[] = [
  {
    kind: "choice",
    key: "firma_como",
    label: "¿Firmas como persona o en nombre de una empresa?",
    required: true,
    options: [
      { value: "persona", label: "Como persona" },
      { value: "empresa", label: "En nombre de una empresa" },
    ],
  },
  { kind: "text", key: "firma_empresa", label: "Nombre de la empresa", required: true, ...when("firma_como", "empresa") },
];


/**
 * Elementos clave por tipo de contrato, para redactarlo sin volver a preguntar.
 * BORRADOR por validar con la firma (pedido de Pablo, 14 dic 2026).
 */
const reg = (k: string): Field[] => [
  { kind: "text", key: `${k}_finca`, label: "Finca, folio y libro del Registro de la Propiedad", required: true, unsure: true, placeholder: "Ej.: finca 1234, folio 56, libro 789 de Guatemala" },
  { kind: "file", key: `${k}_certificacion`, label: "Escritura o certificación registral", unsure: true },
];
const t = (tipo: string, fields: Field[]) => onlyIf("tipo", tipo, fields);
const porTipo: Field[] = [
  ...t("confidencialidad", [
    { kind: "textarea", key: "nda_info", label: "¿Qué información se protege?", required: true, placeholder: "Ej.: recetas, lista de clientes, planes de negocio" },
    { kind: "choice", key: "nda_sentido", label: "¿Quién comparte información?", required: true, options: [{ value: "una", label: "Solo una de las partes" }, { value: "ambas", label: "Las dos partes (mutuo)" }] },
    { kind: "text", key: "nda_plazo", label: "¿Por cuánto tiempo debe guardarse?", unsure: true, placeholder: "Ej.: 3 años después de terminar la relación" },
    { kind: "money", key: "nda_multa", label: "Multa si alguien la revela (Q)", unsure: true },
  ]),
  ...t("transaccion", [
    { kind: "textarea", key: "tr_conflicto", label: "¿Qué conflicto se resuelve?", required: true },
    { kind: "textarea", key: "tr_acuerdo", label: "¿Qué da o hace cada parte para terminarlo?", required: true },
    { kind: "text", key: "tr_expediente", label: "Si hay juicio: juzgado y número de expediente", unsure: true },
  ]),
  ...t("franquicia", [
    { kind: "text", key: "fr_marca", label: "Marca que se franquicia", required: true },
    { kind: "choice", key: "fr_marca_registrada", label: "¿La marca está registrada en Guatemala?", required: true, unsure: true, options: yesNo },
    { kind: "file", key: "fr_registro", label: "Título o registro de la marca", unsure: true },
    { kind: "text", key: "fr_territorio", label: "Territorio o ubicación del local", required: true, placeholder: "Ej.: zona 10 de la Ciudad de Guatemala" },
    { kind: "choice", key: "fr_exclusiva", label: "¿El franquiciado tiene exclusividad en ese territorio?", unsure: true, options: yesNo },
    { kind: "money", key: "fr_cuota", label: "Cuota inicial de franquicia (Q)", unsure: true },
    { kind: "text", key: "fr_regalias", label: "Regalías y cuota de publicidad", unsure: true, placeholder: "Ej.: 5 % de las ventas al mes más 2 % para publicidad" },
    { kind: "textarea", key: "fr_obligaciones", label: "¿Qué da el franquiciante?", unsure: true, placeholder: "Manual de operación, capacitación, proveedores, diseño del local…" },
    { kind: "textarea", key: "fr_terminacion", label: "¿Cuándo se puede terminar y qué pasa al terminar?", unsure: true, placeholder: "Ej.: incumplimiento de estándares; no competir 2 años" },
  ]),
  ...t("transporte", [
    { kind: "textarea", key: "tp_carga", label: "¿Qué se transporta?", required: true },
    { kind: "text", key: "tp_ruta", label: "Origen y destino", required: true },
    { kind: "textarea", key: "tp_danos", label: "¿Quién responde si hay daños o pérdida? ¿Hay seguro?", unsure: true },
  ]),
  ...t("consignacion", [
    { kind: "textarea", key: "cs_mercaderia", label: "Mercadería que se entrega", required: true },
    { kind: "text", key: "cs_precio", label: "Precio mínimo de venta y comisión", required: true, unsure: true, placeholder: "Ej.: venta a Q 150 cada uno; comisión 20 %" },
    { kind: "text", key: "cs_liquidacion", label: "¿Cada cuánto se liquida lo vendido y se devuelve lo no vendido?", unsure: true },
  ]),
  ...t("leasing", [
    { kind: "textarea", key: "ls_bien", label: "Bien que se arrienda (marca, modelo, año, serie)", required: true },
    { kind: "money", key: "ls_valor", label: "Valor del bien (Q)", unsure: true },
    { kind: "money", key: "ls_residual", label: "Precio para comprarlo al final (valor residual, Q)", unsure: true },
    { kind: "text", key: "ls_seguro", label: "¿Quién paga el seguro y el mantenimiento?", unsure: true },
  ]),
  ...t("factoraje", [
    { kind: "textarea", key: "fc_facturas", label: "Facturas que se ceden (número, deudor y monto)", required: true },
    { kind: "text", key: "fc_descuento", label: "Descuento o comisión que cobra quien compra las facturas", unsure: true },
    { kind: "choice", key: "fc_recurso", label: "Si el deudor no paga, ¿responde quien vendió las facturas?", unsure: true, options: yesNo },
  ]),
  ...t("fideicomiso", [
    { kind: "text", key: "fi_fiduciario", label: "Fiduciario (banco o institución autorizada)", required: true, unsure: true },
    { kind: "text", key: "fi_fideicomisario", label: "Beneficiario (fideicomisario)", required: true },
    { kind: "textarea", key: "fi_bienes", label: "Bienes que se entregan en fideicomiso", required: true },
    { kind: "textarea", key: "fi_fin", label: "¿Para qué es? (garantía, administración, inversión…)", required: true },
  ]),
  ...t("cesion", [
    { kind: "text", key: "ce_deudor", label: "¿Quién debe el crédito que se cede?", required: true },
    { kind: "money", key: "ce_monto", label: "Monto del crédito (Q)", required: true },
    { kind: "file", key: "ce_documento", label: "Documento del crédito (contrato, pagaré, factura)", unsure: true },
  ]),
  ...t("cancelacion_garantia", [
    { kind: "choice", key: "cg_tipo", label: "¿Qué se cancela?", required: true, options: [{ value: "hipoteca", label: "Hipoteca" }, { value: "prenda", label: "Prenda" }] },
    { kind: "text", key: "cg_acreedor", label: "Acreedor (banco o persona)", required: true },
    { kind: "text", key: "cg_registro", label: "Datos registrales (finca, folio y libro, o número de la prenda)", required: true, unsure: true },
    { kind: "file", key: "cg_finiquito", label: "Constancia de pago o finiquito del acreedor", unsure: true },
    { kind: "file", key: "cg_escritura", label: "Escritura de la hipoteca o prenda", unsure: true },
  ]),
  ...t("agencia", [
    { kind: "textarea", key: "ag_productos", label: "Productos o servicios que representa", required: true },
    { kind: "text", key: "ag_territorio", label: "Territorio y si es exclusivo", required: true, unsure: true },
    { kind: "text", key: "ag_comision", label: "Comisión y metas de venta", unsure: true },
  ]),
  ...t("deposito", [
    { kind: "textarea", key: "dp_mercaderia", label: "Mercadería que se guarda", required: true },
    { kind: "text", key: "dp_lugar", label: "Dirección de la bodega", required: true },
    { kind: "text", key: "dp_tarifa", label: "Tarifa y si incluye seguro", unsure: true },
  ]),
  ...t("software", [
    { kind: "textarea", key: "sw_entregables", label: "¿Qué se desarrolla y qué se entrega, con fechas?", required: true },
    { kind: "choice", key: "sw_propiedad", label: "¿De quién es el código al final?", required: true, unsure: true, options: [{ value: "cliente", label: "De quien lo paga" }, { value: "desarrollador", label: "Del desarrollador, con licencia de uso" }] },
    { kind: "text", key: "sw_soporte", label: "Garantía y soporte después de entregar", unsure: true },
  ]),
  ...t("terminos", [
    { kind: "text", key: "tc_sitio", label: "Sitio web o aplicación", required: true },
    { kind: "textarea", key: "tc_vende", label: "¿Qué vendes y a quién?", required: true },
    { kind: "textarea", key: "tc_politicas", label: "Envíos, cambios, devoluciones y medios de pago", required: true, unsure: true },
  ]),
  ...t("participacion", [
    { kind: "textarea", key: "pa_aporte", label: "¿Qué aporta el socio que participa?", required: true },
    { kind: "text", key: "pa_reparto", label: "¿Cómo se reparten ganancias y pérdidas?", required: true, unsure: true },
    { kind: "text", key: "pa_cuentas", label: "¿Cada cuánto se rinden cuentas?", unsure: true },
  ]),
  ...t("permuta", [
    { kind: "textarea", key: "pe_das", label: "Inmueble que das (dirección)", required: true },
    ...reg("pe"),
    { kind: "textarea", key: "pe_recibes", label: "Lo que recibes a cambio", required: true },
    { kind: "money", key: "pe_diferencia", label: "Diferencia en dinero, si la hay (Q)", unsure: true },
  ]),
  ...t("opcion", [
    { kind: "textarea", key: "op_bien", label: "Bien sobre el que se da la opción", required: true },
    { kind: "money", key: "op_precio", label: "Precio de compra si se ejerce la opción (Q)", required: true },
    { kind: "text", key: "op_plazo", label: "Plazo para decidir", required: true },
    { kind: "money", key: "op_prima", label: "Pago por la opción (prima), si lo hay (Q)", unsure: true },
  ]),
  ...t("usufructo", [
    { kind: "choice", key: "us_tipo", label: "¿Qué derecho se da?", required: true, unsure: true, options: [{ value: "usufructo", label: "Usufructo (usar y quedarse con los frutos)" }, { value: "uso", label: "Uso" }, { value: "habitacion", label: "Habitación (vivir en el inmueble)" }] },
    { kind: "textarea", key: "us_bien", label: "Bien y dirección", required: true },
    ...reg("us"),
    { kind: "text", key: "us_plazo", label: "Plazo (o de por vida) y si es gratuito o se paga", unsure: true },
  ]),
  ...t("servidumbre", [
    { kind: "choice", key: "sv_tipo", label: "Tipo de servidumbre", required: true, options: [{ value: "paso", label: "De paso" }, { value: "agua", label: "De agua o acueducto" }, { value: "otra", label: "Otra" }] },
    { kind: "text", key: "sv_sirviente", label: "Finca que da el paso o servicio: finca, folio y libro", required: true, unsure: true },
    { kind: "text", key: "sv_dominante", label: "Finca que se beneficia: finca, folio y libro", required: true, unsure: true },
    { kind: "text", key: "sv_medidas", label: "Ubicación y medidas (ancho, largo)", unsure: true },
  ]),
  ...t("vehiculo", [
    { kind: "text", key: "vh_datos", label: "Marca, línea y modelo (año)", required: true },
    { kind: "text", key: "vh_placa", label: "Placa", required: true },
    { kind: "text", key: "vh_vin", label: "Número de chasis o VIN y de motor", required: true, unsure: true },
    { kind: "file", key: "vh_tarjeta", label: "Tarjeta de circulación", required: true, unsure: true },
    { kind: "file", key: "vh_titulo", label: "Título de propiedad del vehículo", unsure: true },
    { kind: "choice", key: "vh_gravamen", label: "¿Tiene prenda, embargo o multas pendientes?", required: true, unsure: true, options: yesNo },
  ]),
  ...t("comodato", [
    { kind: "textarea", key: "cm_bien", label: "Bien que se presta", required: true },
    { kind: "text", key: "cm_uso", label: "¿Para qué se puede usar y quién paga el mantenimiento?", unsure: true },
  ]),
  ...t("capitulaciones", [
    { kind: "choice", key: "cp_regimen", label: "Régimen que quieren", required: true, unsure: true, options: [{ value: "separacion", label: "Separación absoluta de bienes" }, { value: "comunidad", label: "Comunidad absoluta" }, { value: "gananciales", label: "Comunidad de gananciales" }] },
    { kind: "textarea", key: "cp_bienes", label: "Bienes que tiene cada uno al casarse", unsure: true },
    { kind: "date", key: "cp_boda", label: "Fecha del matrimonio (o si ya se casaron)", unsure: true },
  ]),
  ...t("cesion_derechos", [
    { kind: "choice", key: "cd_tipo", label: "¿Qué derechos se ceden?", required: true, options: [{ value: "hereditarios", label: "Hereditarios" }, { value: "posesorios", label: "Posesorios" }, { value: "litigiosos", label: "Litigiosos (de un juicio)" }] },
    { kind: "textarea", key: "cd_detalle", label: "¿De qué herencia, bien o juicio se trata?", required: true },
  ]),
  ...t("finiquito_laboral", [
    { kind: "text", key: "fl_trabajador", label: "Nombre del trabajador y puesto", required: true },
    { kind: "text", key: "fl_fechas", label: "Fecha de inicio y de fin de la relación", required: true },
    { kind: "text", key: "fl_motivo", label: "Motivo del fin (renuncia, despido, mutuo acuerdo)", required: true, unsure: true },
    { kind: "textarea", key: "fl_pagos", label: "Lo que se le paga (indemnización, aguinaldo, bono 14, vacaciones)", unsure: true },
  ]),
  ...t("apertura_credito", [
    { kind: "money", key: "ac_limite", label: "Monto máximo del crédito (Q)", required: true },
    { kind: "text", key: "ac_tasa", label: "Tasa de interés y comisiones", unsure: true },
    { kind: "text", key: "ac_garantia", label: "Garantía (hipoteca, prenda, fianza, ninguna)", unsure: true },
  ]),
  ...t("hipoteca", [
    { kind: "textarea", key: "hp_inmueble", label: "Inmueble que se hipoteca (dirección)", required: true },
    ...reg("hp"),
    { kind: "textarea", key: "hp_deuda", label: "Deuda que garantiza (monto, plazo e interés)", required: true },
  ]),
  ...t("fianza", [
    { kind: "textarea", key: "fz_deuda", label: "Obligación que se garantiza", required: true },
    { kind: "text", key: "fz_fiador", label: "Nombre del fiador", required: true },
    { kind: "choice", key: "fz_solidaria", label: "¿El fiador responde igual que el deudor (solidaria)?", unsure: true, options: yesNo },
  ]),
  ...t("carta_credito", [
    { kind: "choice", key: "cc_tipo", label: "¿Importación o exportación?", required: true, options: [{ value: "importacion", label: "Importación" }, { value: "exportacion", label: "Exportación" }] },
    { kind: "text", key: "cc_banco", label: "Banco que emite o confirma", unsure: true },
    { kind: "textarea", key: "cc_mercaderia", label: "Mercadería, país y términos de entrega (Incoterm)", required: true, unsure: true },
  ]),
  ...t("licencia_autor", [
    { kind: "textarea", key: "la_obra", label: "Obra o software", required: true },
    { kind: "choice", key: "la_tipo", label: "¿Licencia de uso o cesión total?", required: true, unsure: true, options: [{ value: "licencia", label: "Licencia de uso" }, { value: "cesion", label: "Cesión de los derechos" }] },
    { kind: "text", key: "la_alcance", label: "Territorio, plazo y si es exclusiva", unsure: true },
    { kind: "text", key: "la_pago", label: "Pago o regalías", unsure: true },
  ]),
];

export const contrato: IntakeForm = {
  id: "contrato",
  title: "Datos para tu contrato",
  services: [
    "acuerdo-de-confidencialidad",
    "contrato-individual-de-trabajo",
    "transaccion-o-finiquito",
    "contrato-de-franquicia",
    "contrato-de-transporte",
    "contrato-de-consignacion",
    "contrato-de-leasing-arrendamiento-financiero",
    "contrato-de-factoraje",
    "contrato-de-fideicomiso",
    "cesion-de-creditos",
    "cancelacion-o-liberacion-de-hipoteca-o-prenda",
    "otro-contrato-mercantil",
    "otro-contrato-civil",
    "contrato-de-agencia-o-representacion-comercial",
    "contrato-de-deposito-mercantil-o-almacenaje",
    "contrato-de-desarrollo-de-software-o-servicios-tecnologicos",
    "terminos-y-condiciones-para-venta-en-linea",
    "contrato-de-participacion-cuentas-en-participacion",
    "permuta-de-inmueble",
    "contrato-de-opcion-de-compra",
    "usufructo-uso-o-habitacion",
    "constitucion-de-servidumbre",
    "compraventa-de-vehiculo",
    "comodato-prestamo-de-uso-de-un-bien",
    "capitulaciones-matrimoniales",
    "cesion-de-derechos-hereditarios-posesorios-o-litigiosos",
    "finiquito-laboral",
    "contrato-de-apertura-de-credito",
    "contrato-de-hipoteca",
    "contrato-de-fianza",
    "carta-de-credito-importacion-o-exportacion",
    "contrato-de-licencia-o-cesion-de-derechos-de-autor-y-software",
  ],
  summary: [
    "Tu papel, quién firma y el nombre de la otra parte",
    "Tu DPI y, si firmas por una empresa, tu nombramiento",
    "Qué se acuerda, monto, forma de pago y plazo",
    "Los datos propios de tu tipo de contrato (por ejemplo, marca y regalías en una franquicia)",
    "Condiciones especiales y borradores anteriores",
  ],
  prefill: {
    "acuerdo-de-confidencialidad": { contrato: { tipo: "confidencialidad" } },
    "contrato-individual-de-trabajo": { contrato: { tipo: "trabajo" } },
    "transaccion-o-finiquito": { contrato: { tipo: "transaccion" } },
    "contrato-de-franquicia": { contrato: { tipo: "franquicia" } },
    "contrato-de-transporte": { contrato: { tipo: "transporte" } },
    "contrato-de-consignacion": { contrato: { tipo: "consignacion" } },
    "contrato-de-leasing-arrendamiento-financiero": { contrato: { tipo: "leasing" } },
    "contrato-de-factoraje": { contrato: { tipo: "factoraje" } },
    "contrato-de-fideicomiso": { contrato: { tipo: "fideicomiso" } },
    "cesion-de-creditos": { contrato: { tipo: "cesion" } },
    "cancelacion-o-liberacion-de-hipoteca-o-prenda": { contrato: { tipo: "cancelacion_garantia" } },
    "otro-contrato-mercantil": { contrato: { tipo: "otro" } },
    "otro-contrato-civil": { contrato: { tipo: "otro" } },
    "contrato-de-agencia-o-representacion-comercial": { contrato: { tipo: "agencia" } },
    "contrato-de-deposito-mercantil-o-almacenaje": { contrato: { tipo: "deposito" } },
    "contrato-de-desarrollo-de-software-o-servicios-tecnologicos": { contrato: { tipo: "software" } },
    "terminos-y-condiciones-para-venta-en-linea": { contrato: { tipo: "terminos" } },
    "contrato-de-participacion-cuentas-en-participacion": { contrato: { tipo: "participacion" } },
    "permuta-de-inmueble": { contrato: { tipo: "permuta" } },
    "contrato-de-opcion-de-compra": { contrato: { tipo: "opcion" } },
    "usufructo-uso-o-habitacion": { contrato: { tipo: "usufructo" } },
    "constitucion-de-servidumbre": { contrato: { tipo: "servidumbre" } },
    "compraventa-de-vehiculo": { contrato: { tipo: "vehiculo" } },
    "comodato-prestamo-de-uso-de-un-bien": { contrato: { tipo: "comodato" } },
    "capitulaciones-matrimoniales": { contrato: { tipo: "capitulaciones" } },
    "cesion-de-derechos-hereditarios-posesorios-o-litigiosos": { contrato: { tipo: "cesion_derechos" } },
    "finiquito-laboral": { contrato: { tipo: "finiquito_laboral" } },
    "contrato-de-apertura-de-credito": { contrato: { tipo: "apertura_credito" } },
    "contrato-de-hipoteca": { contrato: { tipo: "hipoteca" } },
    "contrato-de-fianza": { contrato: { tipo: "fianza" } },
    "carta-de-credito-importacion-o-exportacion": { contrato: { tipo: "carta_credito" } },
    "contrato-de-licencia-o-cesion-de-derechos-de-autor-y-software": { contrato: { tipo: "licencia_autor" } },
  },
  steps: [
    {
      key: "contrato",
      title: "El contrato",
      fields: [
        {
          kind: "choice",
          key: "tipo",
          label: "¿Qué contrato necesitas?",
          required: true,
          unsure: true,
          options: [
            { value: "confidencialidad", label: "Confidencialidad" },
            { value: "trabajo", label: "Contrato de trabajo" },
            { value: "transaccion", label: "Transacción o finiquito" },
            { value: "franquicia", label: "Franquicia" },
            { value: "transporte", label: "Transporte de mercadería o personas" },
            { value: "consignacion", label: "Consignación", help: "Entregas mercadería para que otro la venda y te pague lo vendido." },
            { value: "leasing", label: "Leasing (arrendamiento financiero)", help: "Uso de un bien (vehículo, maquinaria) pagando cuotas, con opción de compra al final." },
            { value: "factoraje", label: "Factoraje", help: "Vendes tus facturas por cobrar para recibir el dinero antes." },
            { value: "fideicomiso", label: "Fideicomiso", help: "Bienes a cargo de un fiduciario, para administrarlos o como garantía." },
            { value: "cesion", label: "Cesión de créditos", help: "Traspasas a otra persona el derecho de cobrar una deuda." },
            { value: "cancelacion_garantia", label: "Cancelar una hipoteca o prenda", help: "La deuda ya se pagó y hay que liberar el bien en el registro." },
            { value: "agencia", label: "Agencia o representación comercial", help: "Alguien vende o promueve tus productos a cambio de una comisión." },
            { value: "deposito", label: "Depósito o almacenaje de mercadería" },
            { value: "software", label: "Desarrollo de software o servicios de tecnología" },
            { value: "terminos", label: "Términos y condiciones de venta en línea" },
            { value: "participacion", label: "Participación (cuentas en participación)", help: "Un socio aporta a tu negocio y comparten ganancias sin formar sociedad." },
            { value: "permuta", label: "Permuta de inmueble" },
            { value: "opcion", label: "Opción de compra" },
            { value: "usufructo", label: "Usufructo, uso o habitación" },
            { value: "servidumbre", label: "Servidumbre (paso, agua u otro servicio entre fincas)" },
            { value: "vehiculo", label: "Compraventa de vehículo" },
            { value: "comodato", label: "Comodato (préstamo de uso)" },
            { value: "capitulaciones", label: "Capitulaciones matrimoniales" },
            { value: "cesion_derechos", label: "Cesión de derechos" },
            { value: "finiquito_laboral", label: "Finiquito laboral" },
            { value: "apertura_credito", label: "Apertura de crédito" },
            { value: "hipoteca", label: "Hipoteca" },
            { value: "fianza", label: "Fianza" },
            { value: "carta_credito", label: "Carta de crédito" },
            { value: "licencia_autor", label: "Licencia o cesión de derechos de autor o software" },
            { value: "otro", label: "Otro contrato" },
          ],
        },
        { kind: "text", key: "otro_cual", label: "¿Qué contrato?", required: true, ...when("tipo", "otro") },
        tuPapel,
        ...quienFirma,
        avisoTerceros,
        ...contraparteFields(),
      ],
    },
    documentosStep("contrato"),
    {
      key: "terminos",
      title: "Lo que se acuerda",
      fields: [
        { kind: "textarea", key: "objeto", label: "¿Qué se acuerda?", required: true, help: "El bien, el servicio o la información de que se trata." },
        { kind: "money", key: "monto", label: "Monto (Q)", unsure: true },
        { kind: "textarea", key: "pago", label: "Forma de pago", placeholder: "Ej.: 12 cuotas mensuales de Q 5,000", unsure: true },
        { kind: "text", key: "plazo", label: "Plazo o duración", placeholder: "Ej.: 2 años desde el 1 de enero", unsure: true },
        ...porTipo,
        ...onlyIf("tipo", "trabajo", [
          { kind: "text", key: "puesto", label: "Puesto", required: true },
          { kind: "money", key: "salario", label: "Salario mensual (Q)", required: true },
          { kind: "text", key: "jornada", label: "Jornada y horario", required: true, placeholder: "Ej.: diurna, lunes a viernes de 8 a 17" },
          { kind: "textarea", key: "funciones", label: "Funciones principales", required: true, unsure: true },
          { kind: "text", key: "lugar_trabajo", label: "Lugar donde va a trabajar", required: true },
          { kind: "text", key: "beneficios", label: "Bonos o beneficios adicionales a los de ley", unsure: true },
          { kind: "date", key: "inicio", label: "Fecha de inicio", required: true },
          {
            kind: "choice",
            key: "duracion",
            label: "¿Por tiempo indefinido o fijo?",
            required: true,
            unsure: true,
            options: [
              { value: "indefinido", label: "Indefinido" },
              { value: "fijo", label: "Plazo fijo u obra determinada" },
            ],
          },
        ]),
        { kind: "textarea", key: "especiales", label: "Condiciones especiales que ya negociaron", placeholder: "Multas, garantías, renovación, exclusividad…" },
        { kind: "date", key: "para_cuando", label: "¿Para cuándo lo necesitas?" },
        otrosDocumentos("Borrador, contrato anterior u otros documentos"),
      ],
    },
  ],
};
// En el paso "terminos" la condición "tipo" se toma del paso anterior: se resuelve en el formulario (ver contrato.steps).
const terminosStep = contrato.steps.find((st) => st.key === "terminos")!;
terminosStep.fields = terminosStep.fields.map((f) =>
  f.showIf?.key === "tipo" ? ({ ...f, showIf: { key: "contrato.tipo", equals: f.showIf.equals } } as Field) : f,
);

export const tituloCredito: IntakeForm = {
  id: "titulo-credito",
  title: "Datos para tu título de crédito",
  services: ["pagare", "letra-de-cambio"],
  summary: [
    "De qué se trata la deuda",
    "Quién debe y a quién se le paga, con su DPI",
    "Monto y vencimiento o plan de pagos",
    "Si es libre de protesto, intereses, mora y lugar de pago",
    "Aval o garantía",
  ],
  steps: [
    {
      key: "titulo",
      title: "El título",
      fields: [
        {
          kind: "info",
          key: "no_registro",
          title: "No se inscribe en ningún registro",
          body: "El pagaré y la letra de cambio no se inscriben en el Registro Mercantil. Basta con que los firme quien debe (y el aval, si lo hay). Si quieres, legalizamos las firmas.",
        },
        { kind: "textarea", key: "origen", label: "¿De qué se trata? ¿Por qué se debe el dinero?", required: true, placeholder: "Ej.: préstamo personal, venta de mercadería al crédito, saldo de un vehículo" },
        {
          kind: "choice",
          key: "papel",
          label: "Tú eres…",
          required: true,
          options: [
            { value: "acreedor", label: "Quien recibe el pago (acreedor)" },
            { value: "deudor", label: "Quien debe pagar (deudor)" },
          ],
        },
        ...quienFirma,
        ...contraparteFields(),
        { kind: "money", key: "monto", label: "Monto (Q)", required: true, help: "En el documento aparece en letras y números." },
        {
          kind: "choice",
          key: "forma",
          label: "¿Cómo se paga?",
          required: true,
          options: [
            { value: "unico", label: "En un solo pago" },
            { value: "cuotas", label: "En cuotas" },
          ],
        },
        { kind: "date", key: "vencimiento", label: "Fecha de vencimiento", required: true, ...when("forma", "unico") },
        { kind: "textarea", key: "plan", label: "Plan de pagos", required: true, placeholder: "Ej.: 10 cuotas mensuales de Q 2,500 desde el 1 de febrero", ...when("forma", "cuotas") },
        {
          kind: "choice",
          key: "protesto",
          label: "¿Libre de protesto?",
          required: true,
          unsure: true,
          help: "Libre de protesto quiere decir que, si no te pagan, puedes cobrarlo sin levantar primero un acta de protesto ante notario. Es lo más usado.",
          options: [
            { value: "si", label: "Sí, libre de protesto" },
            { value: "no", label: "No" },
          ],
        },
        { kind: "number", key: "interes", label: "Interés anual", suffix: "%", min: 0, max: 100, unsure: true },
        { kind: "number", key: "mora", label: "Interés por mora", suffix: "%", min: 0, max: 100, unsure: true },
        { kind: "text", key: "lugar", label: "Lugar de pago", unsure: true },
        { kind: "choice", key: "legalizar", label: "¿Quieres que legalicemos las firmas?", unsure: true, options: yesNo },
        { kind: "choice", key: "aval", label: "¿Lleva aval o garantía?", required: true, unsure: true, options: yesNo },
        { kind: "textarea", key: "aval_detalle", label: "¿Cuál?", ...when("aval", "si") },
      ],
    },
    documentosStep("titulo"),
  ],
};

export const revisionContrato: IntakeForm = {
  id: "revision-contrato",
  title: "Datos para revisar tu contrato",
  services: ["revision-de-un-contrato-existente"],
  summary: ["El contrato a revisar", "Tu papel", "Qué te preocupa", "Para cuándo lo necesitas"],
  steps: [
    {
      key: "revision",
      title: "El contrato",
      fields: [
        { kind: "file", key: "contrato", label: "Contrato a revisar", required: true },
        tuPapel,
        { kind: "choice", key: "firmado", label: "¿Ya está firmado?", required: true, options: yesNo },
        { kind: "textarea", key: "preocupa", label: "¿Qué te preocupa o qué quieres que revisemos?", required: true },
        { kind: "date", key: "para_cuando", label: "¿Para cuándo lo necesitas?" },
        otrosDocumentos(),
      ],
    },
  ],
};

export const acuerdoAccionistas: IntakeForm = {
  id: "acuerdo-accionistas",
  title: "Datos para el acuerdo de accionistas",
  services: ["acuerdo-de-accionistas"],
  summary: ["Sociedad y accionistas con su porcentaje", "Temas a regular", "Qué les preocupa", "Pacto social o estatutos"],
  steps: [
    {
      key: "sociedad",
      title: "Sociedad y accionistas",
      fields: [
        { kind: "text", key: "sociedad", label: "Nombre de la sociedad", required: true },
        { kind: "file", key: "estatutos", label: "Escritura constitutiva o estatutos", unsure: true },
        {
          kind: "group",
          key: "accionistas",
          label: "Accionistas que firman",
          itemLabel: "Accionista",
          min: 2,
          max: 20,
          fields: [
            { kind: "text", key: "nombre", label: "Nombre (persona o sociedad)", required: true },
            { kind: "number", key: "porcentaje", label: "Porcentaje", suffix: "%", min: 0, max: 100, required: true, unsure: true },
            { kind: "text", key: "rol", label: "Rol en la empresa", placeholder: "Ej.: fundador, inversionista, director" },
          ],
        },
      ],
    },
    {
      key: "temas",
      title: "Qué quieren acordar",
      intro: "BORRADOR por validar con la firma (pedido de Pablo, 17 dic 2026).",
      fields: [
        {
          kind: "info",
          key: "que_es",
          title: "¿Qué es un acuerdo de accionistas?",
          body: "Un contrato privado entre los accionistas que complementa la escritura social. Lo más común es regular: quién puede vender sus acciones y a quién se le ofrecen primero; si un socio vende, que los demás puedan vender con él (tag-along) o que la mayoría pueda obligar a todos a vender (drag-along); quién integra el consejo; qué decisiones necesitan una mayoría especial; cómo se reparten las utilidades; no competencia; y qué hacer si hay empate entre socios.",
        },
        {
          kind: "choice",
          key: "temas",
          label: "Temas a regular",
          required: true,
          unsure: true,
          multiple: true,
          options: [
            { value: "venta", label: "Venta de acciones y derecho de preferencia" },
            { value: "salida", label: "Salida conjunta (tag-along / drag-along)" },
            { value: "consejo", label: "Quién integra el consejo" },
            { value: "mayorias", label: "Decisiones que requieren mayoría especial" },
            { value: "dividendos", label: "Reparto de utilidades" },
            { value: "no_competencia", label: "No competencia" },
            { value: "empate", label: "Qué hacer si hay empate entre socios" },
            { value: "vesting", label: "Acciones de fundadores que se ganan con el tiempo (vesting)" },
          ],
        },
        { kind: "textarea", key: "preocupa", label: "¿Qué les preocupa o qué quieren evitar?", required: true },
        {
          kind: "textarea",
          key: "condiciones",
          label: "Condiciones que ya acordaron",
          unsure: true,
          placeholder: "Ej.: nadie vende sin ofrecer primero a los socios; las deudas mayores a Q 200,000 las aprueba el 75 %; dividendos del 30 % de las utilidades",
        },
        { kind: "file", key: "libro", label: "Libro de registro de acciones o títulos", unsure: true },
        otrosDocumentos(),
      ],
    },
  ],
};

export const cartaIntencion: IntakeForm = {
  id: "carta-intencion",
  title: "Datos de la operación",
  services: [
    "carta-de-intencion-loi-o-term-sheet",
    "due-diligence-legal-revision-antes-de-comprar-o-invertir",
    "contrato-de-compraventa-de-acciones-o-de-una-empresa",
    "joint-venture-o-alianza-estrategica",
  ],
  prefill: {
    "contrato-de-compraventa-de-acciones-o-de-una-empresa": { operacion: { tipo: "acciones" } },
    "joint-venture-o-alianza-estrategica": { operacion: { tipo: "alianza" } },
  },
  summary: ["Tipo de operación y partes", "Valor estimado y forma de pago", "Si es vinculante, exclusividad y confidencialidad"],
  steps: [
    {
      key: "operacion",
      title: "La operación",
      fields: [
        {
          kind: "choice",
          key: "tipo",
          label: "Tipo de operación",
          required: true,
          unsure: true,
          options: [
            { value: "acciones", label: "Compra de acciones" },
            { value: "activos", label: "Compra de activos o de un negocio" },
            { value: "inversion", label: "Inversión" },
            { value: "alianza", label: "Alianza o joint venture" },
            { value: "otra", label: "Otra" },
          ],
        },
        { kind: "text", key: "papel", label: "Tu papel", required: true, placeholder: "Ej.: comprador, vendedor, inversionista" },
        ...contraparteFields(),
        { kind: "money", key: "valor", label: "Valor estimado (Q)", unsure: true },
        { kind: "textarea", key: "pago", label: "Forma de pago", unsure: true },
        { kind: "choice", key: "vinculante", label: "¿Debe ser obligatoria (vinculante)?", required: true, unsure: true, options: yesNo },
        { kind: "choice", key: "exclusividad", label: "¿Exclusividad para negociar?", unsure: true, options: yesNo },
        { kind: "number", key: "exclusividad_dias", label: "¿Por cuántos días?", min: 1, ...when("exclusividad", "si") },
        { kind: "choice", key: "confidencialidad", label: "¿Incluye confidencialidad?", unsure: true, options: yesNo },
        otrosDocumentos(),
      ],
    },
  ],
};

export const inversion: IntakeForm = {
  id: "inversion",
  title: "Datos de la inversión",
  services: ["estructura-de-inversion-para-emprendimientos"],
  summary: ["Datos de la empresa", "Tipo de inversión, monto y valoración", "Qué pide el inversionista", "Documentos de la empresa"],
  steps: [
    {
      key: "inversion",
      title: "La inversión",
      fields: [
        { kind: "text", key: "empresa", label: "Nombre de la empresa que recibe la inversión", required: true },
        {
          kind: "choice",
          key: "papel",
          label: "Tú eres…",
          required: true,
          options: [
            { value: "empresa", label: "La empresa o sus fundadores" },
            { value: "inversionista", label: "El inversionista" },
          ],
        },
        {
          kind: "choice",
          key: "tipo",
          label: "Tipo de inversión",
          required: true,
          unsure: true,
          options: [
            { value: "capital", label: "Aporte a cambio de acciones" },
            { value: "convertible", label: "Préstamo que se convierte en acciones" },
            { value: "otra", label: "Otra" },
          ],
        },
        { kind: "money", key: "monto", label: "Monto (Q)", required: true, unsure: true },
        { kind: "money", key: "valoracion", label: "Valoración de la empresa (Q), si la hay", unsure: true },
        { kind: "textarea", key: "derechos", label: "¿Qué pide el inversionista?", placeholder: "Ej.: un puesto en el consejo, derecho a veto, información mensual", unsure: true },
        { kind: "file", key: "documentos_empresa", label: "Escritura, estatutos o presentación de la empresa", unsure: true },
        otrosDocumentos(),
      ],
    },
  ],
};

export const contratosForms = [contrato, tituloCredito, revisionContrato, acuerdoAccionistas, cartaIntencion, inversion];
