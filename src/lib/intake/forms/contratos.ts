import type { Field, IntakeForm } from "../types";
import { avisoTerceros, contraparteFields, onlyIf, otrosDocumentos, when, yesNo } from "../blocks";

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
  summary: ["Tu papel y quién firma", "Nombre de la otra parte (sin datos personales)", "Qué se acuerda, monto, forma de pago y plazo", "Condiciones especiales y borradores anteriores"],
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
    {
      key: "terminos",
      title: "Lo que se acuerda",
      fields: [
        { kind: "textarea", key: "objeto", label: "¿Qué se acuerda?", required: true, help: "El bien, el servicio o la información de que se trata." },
        { kind: "money", key: "monto", label: "Monto (Q)", unsure: true },
        { kind: "textarea", key: "pago", label: "Forma de pago", placeholder: "Ej.: 12 cuotas mensuales de Q 5,000", unsure: true },
        { kind: "text", key: "plazo", label: "Plazo o duración", placeholder: "Ej.: 2 años desde el 1 de enero", unsure: true },
        ...onlyIf("tipo", "trabajo", [
          { kind: "text", key: "puesto", label: "Puesto", required: true },
          { kind: "money", key: "salario", label: "Salario mensual (Q)", required: true },
          { kind: "text", key: "jornada", label: "Jornada y horario", required: true, placeholder: "Ej.: diurna, lunes a viernes de 8 a 17" },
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
contrato.steps[1].fields = contrato.steps[1].fields.map((f) =>
  f.showIf?.key === "tipo" ? ({ ...f, showIf: { key: "contrato.tipo", equals: f.showIf.equals } } as Field) : f,
);

export const tituloCredito: IntakeForm = {
  id: "titulo-credito",
  title: "Datos para tu título de crédito",
  services: ["pagare", "letra-de-cambio"],
  summary: ["Quién debe y a quién se le paga", "Monto y vencimiento o plan de pagos", "Intereses, mora y lugar de pago", "Aval o garantía"],
  steps: [
    {
      key: "titulo",
      title: "El título",
      fields: [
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
        { kind: "number", key: "interes", label: "Interés anual", suffix: "%", min: 0, max: 100, unsure: true },
        { kind: "number", key: "mora", label: "Interés por mora", suffix: "%", min: 0, max: 100, unsure: true },
        { kind: "text", key: "lugar", label: "Lugar de pago", unsure: true },
        { kind: "choice", key: "aval", label: "¿Lleva aval o garantía?", required: true, unsure: true, options: yesNo },
        { kind: "textarea", key: "aval_detalle", label: "¿Cuál?", ...when("aval", "si") },
      ],
    },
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
      fields: [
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
