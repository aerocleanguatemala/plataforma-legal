import type { IntakeForm } from "../types";
import { documentosStep, garantiaFields, inmuebleFields, onlyIf, otrosDocumentos, partesFields, when, yesNo } from "../blocks";

/**
 * Contratos más comunes en la práctica de la firma (lista de Pablo, 10 dic 2026): cada uno pregunta
 * sus elementos clave para poder redactarlo.
 */

const pagoFields = (label = "Precio") => [
  { kind: "money" as const, key: "precio", label: `${label} (Q)`, required: true },
  {
    kind: "choice" as const,
    key: "moneda",
    label: "Moneda",
    required: true,
    options: [
      { value: "gtq", label: "Quetzales" },
      { value: "usd", label: "Dólares" },
    ],
  },
  { kind: "textarea" as const, key: "forma_pago", label: "Forma de pago", required: true, placeholder: "Ej.: 30 % al firmar y el resto contra entrega; o financiado por un banco" },
];

const cuandoFirmar = { kind: "date" as const, key: "para_cuando", label: "¿Para cuándo necesitan firmar?" };

/* ---------------- Inmuebles ---------------- */

export const promesaInmueble: IntakeForm = {
  id: "promesa-inmueble",
  title: "Datos para la promesa de compraventa",
  services: ["promesa-de-compraventa-de-inmueble"],
  summary: ["Si vendes o compras y el nombre de la otra parte", "Tipo de inmueble, ubicación y finca, folio y libro", "Precio, arras y forma de pago", "Plazo de la promesa y qué pasa si alguien no cumple"],
  steps: [
    {
      key: "partes",
      title: "Las partes",
      fields: partesFields([
        { value: "vendedor", label: "Quien promete vender" },
        { value: "comprador", label: "Quien promete comprar" },
      ]),
    },
    { key: "inmueble", title: "El inmueble", fields: inmuebleFields() },
    {
      key: "condiciones",
      title: "Precio, arras y plazo",
      fields: [
        ...pagoFields("Precio total"),
        {
          kind: "info",
          key: "arras_ayuda",
          title: "¿Qué son las arras?",
          body: "Es el dinero que se entrega al firmar la promesa como señal de que el negocio va en serio. Normalmente se descuenta del precio, y si alguien se arrepiente o no cumple, se pierden o se devuelven según lo que pacten.",
        },
        { kind: "choice", key: "arras", label: "¿Se entregan arras?", required: true, unsure: true, options: yesNo },
        ...onlyIf("arras", "si", [
          { kind: "money", key: "arras_monto", label: "Monto de las arras (Q)", required: true },
          { kind: "choice", key: "arras_precio", label: "¿Se descuentan del precio?", required: true, unsure: true, options: yesNo },
        ]),
        { kind: "text", key: "plazo", label: "Plazo de la promesa", required: true, unsure: true, placeholder: "Ej.: 6 meses, o hasta el 30 de junio de 2027", help: "El tiempo que tienen para firmar la compraventa definitiva." },
        {
          kind: "choice",
          key: "condicion",
          label: "¿La compra depende de algo?",
          multiple: true,
          options: [
            { value: "credito", label: "Que el banco apruebe un crédito" },
            { value: "liberar", label: "Que se cancele una hipoteca o embargo" },
            { value: "documentos", label: "Que el vendedor complete documentos" },
            { value: "nada", label: "No, de nada" },
          ],
        },
        { kind: "textarea", key: "incumplimiento", label: "¿Qué pasa si alguien no cumple?", unsure: true, placeholder: "Ej.: se pierden las arras, multa de Q 10,000" },
        { kind: "date", key: "entrega", label: "¿Cuándo se entrega el inmueble?", unsure: true },
        cuandoFirmar,
        otrosDocumentos(),
      ],
    },
  ],
};

export const compraventaInmueble: IntakeForm = {
  id: "compraventa-inmueble",
  title: "Datos para la compraventa del inmueble",
  services: ["compraventa-de-inmueble"],
  summary: ["Si vendes o compras y el nombre de la otra parte", "Tipo de inmueble, ubicación y finca, folio y libro", "Precio y forma de pago", "Promesa anterior, si la hubo, y entrega"],
  steps: [
    {
      key: "partes",
      title: "Las partes",
      fields: partesFields([
        { value: "vendedor", label: "Vendedor" },
        { value: "comprador", label: "Comprador" },
      ]),
    },
    { key: "inmueble", title: "El inmueble", fields: inmuebleFields() },
    {
      key: "condiciones",
      title: "Precio y entrega",
      fields: [
        ...pagoFields(),
        { kind: "choice", key: "promesa", label: "¿Firmaron antes una promesa de compraventa?", required: true, options: yesNo },
        { kind: "file", key: "promesa_archivo", label: "Promesa de compraventa", unsure: true, ...when("promesa", "si") },
        {
          kind: "choice",
          key: "primera_venta",
          label: "¿Es la primera venta del inmueble (nuevo, de la constructora)?",
          required: true,
          unsure: true,
          options: yesNo,
          help: "Cambia el impuesto que se paga; el abogado lo confirma.",
        },
        { kind: "choice", key: "banco", label: "¿El comprador paga con un crédito bancario?", required: true, unsure: true, options: yesNo },
        { kind: "date", key: "entrega", label: "¿Cuándo se entrega el inmueble?", unsure: true },
        { kind: "file", key: "iusi", label: "Último recibo de IUSI pagado", unsure: true },
        cuandoFirmar,
        otrosDocumentos(),
      ],
    },
  ],
};

export const arrendamiento: IntakeForm = {
  id: "arrendamiento",
  title: "Datos para el contrato de arrendamiento",
  services: ["contrato-de-arrendamiento-local-oficina-o-vivienda"],
  summary: ["Si arrendas o alquilas y el nombre de la otra parte", "Inmueble: tipo, ubicación, destino y finca, folio y libro", "Plazo fijo o prorrogable", "Renta, incremento, depósito y gastos"],
  steps: [
    {
      key: "partes",
      title: "Las partes",
      fields: partesFields([
        { value: "arrendante", label: "Dueño que da en arrendamiento (arrendante)" },
        { value: "arrendatario", label: "Quien alquila (arrendatario)" },
      ]),
    },
    { key: "inmueble", title: "El inmueble", fields: inmuebleFields({ destino: true }) },
    {
      key: "condiciones",
      title: "Plazo y renta",
      fields: [
        { kind: "text", key: "plazo", label: "Plazo", required: true, placeholder: "Ej.: 2 años" },
        { kind: "date", key: "inicio", label: "Fecha de inicio", required: true },
        {
          kind: "choice",
          key: "plazo_tipo",
          label: "Al terminar el plazo…",
          required: true,
          unsure: true,
          options: [
            { value: "fijo", label: "Termina (plazo fijo)" },
            { value: "prorroga", label: "Se renueva automáticamente" },
            { value: "acuerdo", label: "Se renueva solo si ambos lo acuerdan" },
          ],
        },
        { kind: "money", key: "renta", label: "Renta mensual (Q)", required: true },
        { kind: "choice", key: "renta_iva", label: "¿La renta incluye IVA?", required: true, unsure: true, options: yesNo },
        {
          kind: "choice",
          key: "incremento",
          label: "¿La renta sube con el tiempo?",
          required: true,
          unsure: true,
          options: [
            { value: "no", label: "No" },
            { value: "porcentaje", label: "Sí, un porcentaje cada año" },
            { value: "otro", label: "Sí, de otra forma" },
          ],
        },
        { kind: "number", key: "incremento_pct", label: "Incremento anual", suffix: "%", min: 0, max: 100, required: true, ...when("incremento", "porcentaje") },
        { kind: "text", key: "incremento_otro", label: "¿Cómo sube?", required: true, ...when("incremento", "otro") },
        { kind: "money", key: "deposito", label: "Depósito (Q)", unsure: true, help: "Lo usual es uno o dos meses de renta." },
        { kind: "text", key: "dia_pago", label: "Día y forma de pago", placeholder: "Ej.: los primeros 5 días de cada mes, por transferencia" },
        {
          kind: "choice",
          key: "gastos",
          label: "¿Qué paga quien alquila?",
          multiple: true,
          options: [
            { value: "luz_agua", label: "Luz, agua y teléfono" },
            { value: "mantenimiento", label: "Cuota de mantenimiento" },
            { value: "reparaciones", label: "Reparaciones menores" },
            { value: "iusi", label: "IUSI" },
          ],
        },
        { kind: "choice", key: "fiador", label: "¿Habrá fiador?", unsure: true, options: yesNo },
        { kind: "choice", key: "subarrendar", label: "¿Se permite subarrendar?", unsure: true, options: yesNo },
        { kind: "textarea", key: "especiales", label: "Otras condiciones", placeholder: "Mejoras, rótulos, horarios, penalidad por salida anticipada…" },
        cuandoFirmar,
        otrosDocumentos(),
      ],
    },
  ],
};

/* ---------------- Obra y servicios ---------------- */

export const contratoObra: IntakeForm = {
  id: "contrato-obra",
  title: "Datos para el contrato de obra",
  services: ["contrato-de-obra"],
  summary: ["Si encargas o ejecutas la obra y el nombre de la otra parte", "Tipo de obra, ubicación y duración", "Precio, anticipo y pagos por avance", "Materiales, garantías y penalidad por atraso"],
  steps: [
    {
      key: "partes",
      title: "Las partes",
      fields: partesFields([
        { value: "dueno", label: "Quien encarga la obra" },
        { value: "contratista", label: "Quien la construye (contratista)" },
      ]),
    },
    {
      key: "obra",
      title: "La obra",
      fields: [
        {
          kind: "choice",
          key: "tipo",
          label: "¿Qué tipo de obra?",
          required: true,
          options: [
            { value: "construccion", label: "Construcción nueva" },
            { value: "remodelacion", label: "Remodelación o ampliación" },
            { value: "instalacion", label: "Instalación (eléctrica, hidráulica, aire acondicionado…)" },
            { value: "otra", label: "Otra" },
          ],
        },
        { kind: "textarea", key: "descripcion", label: "Describe la obra", required: true },
        { kind: "textarea", key: "ubicacion", label: "¿Dónde se hace?", required: true },
        { kind: "date", key: "inicio", label: "Fecha de inicio", required: true, unsure: true },
        { kind: "text", key: "duracion", label: "¿Cuánto dura?", required: true, placeholder: "Ej.: 4 meses" },
        { kind: "file", key: "planos", label: "Planos, presupuesto o especificaciones", unsure: true },
      ],
    },
    {
      key: "pago",
      title: "Precio y condiciones",
      fields: [
        {
          kind: "choice",
          key: "precio_tipo",
          label: "¿Cómo se fija el precio?",
          required: true,
          unsure: true,
          options: [
            { value: "alzado", label: "Un precio total cerrado (suma alzada)" },
            { value: "unitario", label: "Por unidad o avance (precio unitario)" },
            { value: "administracion", label: "Costo más un porcentaje (por administración)" },
          ],
        },
        { kind: "money", key: "precio", label: "Precio total o estimado (Q)", required: true },
        { kind: "number", key: "anticipo", label: "Anticipo", suffix: "%", min: 0, max: 100, unsure: true },
        { kind: "textarea", key: "pagos", label: "¿Cómo se paga el resto?", required: true, placeholder: "Ej.: contra avances mensuales aprobados por el supervisor" },
        {
          kind: "choice",
          key: "materiales",
          label: "¿Quién pone los materiales?",
          required: true,
          options: [
            { value: "contratista", label: "El contratista" },
            { value: "dueno", label: "Quien encarga la obra" },
            { value: "mixto", label: "Una parte cada uno" },
          ],
        },
        {
          kind: "choice",
          key: "garantias",
          label: "¿Qué garantías se piden al contratista?",
          multiple: true,
          unsure: true,
          options: [
            { value: "anticipo", label: "Fianza de anticipo" },
            { value: "cumplimiento", label: "Fianza de cumplimiento" },
            { value: "calidad", label: "Garantía de calidad o vicios ocultos" },
            { value: "ninguna", label: "Ninguna" },
          ],
        },
        { kind: "textarea", key: "atraso", label: "Penalidad por atraso", unsure: true, placeholder: "Ej.: Q 500 por cada día de atraso" },
        { kind: "text", key: "supervisor", label: "¿Quién supervisa y recibe la obra?", unsure: true },
        cuandoFirmar,
        otrosDocumentos(),
      ],
    },
  ],
};

export const servicios: IntakeForm = {
  id: "servicios",
  title: "Datos para el contrato de servicios",
  services: ["contrato-de-prestacion-de-servicios"],
  summary: ["Si prestas o contratas el servicio y la otra parte", "Qué servicio y qué se entrega", "Plazo, honorarios y forma de pago", "Confidencialidad y exclusividad"],
  steps: [
    {
      key: "partes",
      title: "Las partes",
      fields: partesFields([
        { value: "prestador", label: "Quien presta el servicio" },
        { value: "cliente", label: "Quien contrata el servicio" },
      ]),
    },
    {
      key: "servicio",
      title: "El servicio",
      fields: [
        { kind: "textarea", key: "descripcion", label: "¿Qué servicio se presta?", required: true },
        { kind: "textarea", key: "entregables", label: "¿Qué se entrega y cuándo?", unsure: true },
        { kind: "text", key: "plazo", label: "Plazo", required: true, placeholder: "Ej.: 12 meses, o hasta terminar el proyecto" },
        { kind: "money", key: "honorarios", label: "Honorarios (Q)", required: true },
        {
          kind: "choice",
          key: "honorarios_tipo",
          label: "¿Cómo se cobran?",
          required: true,
          options: [
            { value: "mensual", label: "Una cuota mensual" },
            { value: "total", label: "Un precio total" },
            { value: "hora", label: "Por hora" },
            { value: "entregable", label: "Por entregable" },
          ],
        },
        { kind: "text", key: "forma_pago", label: "Forma de pago", placeholder: "Ej.: contra factura, a 30 días" },
        { kind: "choice", key: "confidencialidad", label: "¿Incluye confidencialidad?", unsure: true, options: yesNo },
        { kind: "choice", key: "exclusividad", label: "¿Hay exclusividad?", unsure: true, options: yesNo },
        { kind: "textarea", key: "especiales", label: "Otras condiciones", placeholder: "Penalidades, propiedad de lo que se produce, terminación anticipada…" },
        cuandoFirmar,
        otrosDocumentos(),
      ],
    },
  ],
};

export const mercantil: IntakeForm = {
  id: "mercantil",
  title: "Datos para el contrato mercantil",
  services: ["compraventa-mercantil", "contrato-de-suministro", "contrato-de-distribucion"],
  summary: ["Tu papel y la otra parte", "Productos, precio y volumen", "Entrega, plazo y territorio", "Exclusividad y metas"],
  prefill: {
    "compraventa-mercantil": { operacion: { tipo: "compraventa" } },
    "contrato-de-suministro": { operacion: { tipo: "suministro" } },
    "contrato-de-distribucion": { operacion: { tipo: "distribucion" } },
  },
  steps: [
    {
      key: "partes",
      title: "Las partes",
      fields: partesFields([
        { value: "vende", label: "Quien vende o suministra" },
        { value: "compra", label: "Quien compra o distribuye" },
      ]),
    },
    {
      key: "operacion",
      title: "La operación",
      fields: [
        {
          kind: "choice",
          key: "tipo",
          label: "¿Qué contrato?",
          required: true,
          unsure: true,
          options: [
            { value: "compraventa", label: "Compraventa de una sola vez" },
            { value: "suministro", label: "Suministro (entregas periódicas)" },
            { value: "distribucion", label: "Distribución (revender los productos)" },
          ],
        },
        { kind: "textarea", key: "productos", label: "¿Qué productos?", required: true },
        { kind: "money", key: "precio", label: "Precio o valor estimado (Q)", unsure: true },
        { kind: "textarea", key: "forma_pago", label: "Forma de pago y crédito", placeholder: "Ej.: crédito a 60 días" },
        { kind: "text", key: "volumen", label: "Volumen o frecuencia de entregas", unsure: true, ...when("tipo", ["suministro", "distribucion"]) },
        { kind: "text", key: "entrega", label: "¿Dónde y cómo se entrega? ¿Quién paga el transporte?", unsure: true },
        { kind: "text", key: "plazo", label: "Plazo del contrato", unsure: true },
        ...onlyIf("tipo", "distribucion", [
          { kind: "text", key: "territorio", label: "Territorio", required: true, placeholder: "Ej.: Guatemala y El Salvador" },
          { kind: "choice", key: "exclusiva", label: "¿Es exclusiva?", required: true, unsure: true, options: yesNo },
          { kind: "text", key: "metas", label: "Metas mínimas de venta", unsure: true },
        ]),
        { kind: "textarea", key: "especiales", label: "Otras condiciones", placeholder: "Garantía de los productos, devoluciones, uso de la marca…" },
        cuandoFirmar,
        otrosDocumentos(),
      ],
    },
  ],
};

/* ---------------- Créditos y garantías ---------------- */

export const credito: IntakeForm = {
  id: "credito",
  title: "Datos del crédito o la deuda",
  services: ["contrato-de-prestamo-o-mutuo-con-garantia", "reconocimiento-de-deuda", "convenio-de-reestructuracion-de-deuda"],
  summary: ["Si prestas o debes y la otra parte", "Monto, plazo, interés y mora", "Plan de pagos", "Garantía: hipoteca (finca, folio y libro), prenda o fiador"],
  prefill: {
    "contrato-de-prestamo-o-mutuo-con-garantia": { deuda: { tipo: "prestamo" } },
    "reconocimiento-de-deuda": { deuda: { tipo: "reconocimiento" } },
    "convenio-de-reestructuracion-de-deuda": { deuda: { tipo: "reestructuracion" } },
  },
  steps: [
    {
      key: "partes",
      title: "Las partes",
      fields: partesFields(
        [
          { value: "acreedor", label: "Quien presta o a quien le deben (acreedor)" },
          { value: "deudor", label: "Quien recibe el préstamo o debe (deudor)" },
        ],
        "La otra parte",
      ),
    },
    {
      key: "deuda",
      title: "El crédito",
      fields: [
        {
          kind: "choice",
          key: "tipo",
          label: "¿Qué necesitas?",
          required: true,
          options: [
            { value: "prestamo", label: "Documentar un préstamo nuevo" },
            { value: "reconocimiento", label: "Reconocer una deuda que ya existe" },
            { value: "reestructuracion", label: "Cambiar las condiciones de una deuda" },
          ],
        },
        { kind: "money", key: "monto", label: "Monto (Q)", required: true },
        { kind: "textarea", key: "origen", label: "¿De dónde viene la deuda?", required: true, placeholder: "Ej.: facturas de 2025 sin pagar", ...when("tipo", ["reconocimiento", "reestructuracion"]) },
        { kind: "text", key: "destino", label: "¿Para qué es el préstamo?", ...when("tipo", "prestamo") },
        { kind: "text", key: "plazo", label: "Plazo", required: true, placeholder: "Ej.: 24 meses" },
        { kind: "number", key: "interes", label: "Interés anual", suffix: "%", min: 0, max: 100, unsure: true },
        { kind: "number", key: "mora", label: "Interés por mora", suffix: "%", min: 0, max: 100, unsure: true },
        { kind: "textarea", key: "plan", label: "Plan de pagos", required: true, placeholder: "Ej.: 24 cuotas mensuales de Q 5,000; o un solo pago al vencimiento" },
        { kind: "choice", key: "pagare", label: "¿Se firma también un pagaré?", unsure: true, options: yesNo },
        ...garantiaFields,
        cuandoFirmar,
        otrosDocumentos(),
      ],
    },
  ],
};

export const prenda: IntakeForm = {
  id: "prenda",
  title: "Datos para el contrato de prenda",
  services: ["contrato-de-prenda"],
  summary: ["Quién da la prenda y a quién", "Bien que se da en prenda y su valor", "Deuda que garantiza", "Quién conserva el bien"],
  steps: [
    {
      key: "partes",
      title: "Las partes",
      fields: partesFields([
        { value: "acreedor", label: "Quien recibe la garantía (acreedor)" },
        { value: "deudor", label: "Quien da el bien en prenda (deudor)" },
      ]),
    },
    {
      key: "prenda",
      title: "La prenda",
      fields: [
        {
          kind: "choice",
          key: "bien_tipo",
          label: "¿Qué bien?",
          required: true,
          options: [
            { value: "vehiculo", label: "Vehículo" },
            { value: "maquinaria", label: "Maquinaria o equipo" },
            { value: "inventario", label: "Inventario o mercadería" },
            { value: "cosecha", label: "Cosecha o ganado" },
            { value: "otro", label: "Otro" },
          ],
        },
        { kind: "textarea", key: "bien", label: "Descríbelo", required: true, help: "Marca, modelo, serie. Si es vehículo: placa, chasis y motor." },
        { kind: "file", key: "bien_documento", label: "Tarjeta de circulación, factura o título del bien", unsure: true },
        { kind: "money", key: "valor", label: "Valor aproximado (Q)", unsure: true },
        { kind: "money", key: "deuda", label: "Monto de la deuda que garantiza (Q)", required: true },
        { kind: "text", key: "plazo", label: "Plazo de la deuda", required: true },
        {
          kind: "choice",
          key: "quien_conserva",
          label: "¿Quién se queda con el bien mientras se paga?",
          required: true,
          unsure: true,
          options: [
            { value: "deudor", label: "El deudor lo sigue usando" },
            { value: "acreedor", label: "Se le entrega al acreedor" },
          ],
        },
        { kind: "choice", key: "seguro", label: "¿El bien debe estar asegurado?", unsure: true, options: yesNo },
        cuandoFirmar,
        otrosDocumentos(),
      ],
    },
  ],
};

export const contratosTipicos = [promesaInmueble, compraventaInmueble, arrendamiento, contratoObra, servicios, mercantil, credito, prenda];

// Después de "Las partes", cada contrato pide los documentos de quienes firman (pedido de Pablo, 14 dic 2026).
for (const form of contratosTipicos) {
  const i = form.steps.findIndex((st) => st.key === "partes");
  if (i >= 0) form.steps.splice(i + 1, 0, documentosStep("partes"));
}
