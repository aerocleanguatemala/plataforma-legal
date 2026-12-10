import type { Field, Option, ShowIf, Step } from "./types";

/**
 * Piezas que se repiten entre formularios. Los textos de ayuda son borradores en lenguaje sencillo
 * pendientes de validación de la firma (ver doc "Formularios de requisitos por servicio").
 */

export const yesNo: Option[] = [
  { value: "si", label: "Sí" },
  { value: "no", label: "No" },
];

export const when = (key: string, equals: string | string[]): { showIf: ShowIf } => ({ showIf: { key, equals } });

/** Aplica la misma condición a varios campos. */
export const onlyIf = (key: string, equals: string | string[], fields: Field[]): Field[] =>
  fields.map((f) => ({ ...f, showIf: { key, equals } }) as Field);

/** Persona individual o sociedad, con sus documentos. Sirve para titulares, mandantes, accionistas… */
export function personaOSociedad(label = "¿Es una persona o una sociedad?"): Field[] {
  return [
    {
      kind: "choice",
      key: "tipo",
      label,
      required: true,
      options: [
        { value: "individual", label: "Persona individual" },
        { value: "sociedad", label: "Una sociedad o empresa" },
      ],
    },
    ...onlyIf("tipo", "individual", [
      { kind: "text", key: "nombre", label: "Nombre completo", required: true },
      { kind: "file", key: "dpi", label: "DPI (ambos lados) o pasaporte", required: true, help: "Foto o PDF legible." },
    ]),
    ...onlyIf("tipo", "sociedad", [
      { kind: "text", key: "sociedad_nombre", label: "Nombre de la sociedad", required: true },
      { kind: "text", key: "representante", label: "Nombre del representante legal", required: true },
      { kind: "file", key: "representante_dpi", label: "DPI del representante legal", required: true },
      { kind: "file", key: "representante_nombramiento", label: "Nombramiento del representante legal (inscrito)", required: true, unsure: true },
    ]),
  ];
}

/** Primer paso de los trámites sobre una sociedad o empresa que ya existe. */
export function empresaStep(intro?: string): Step {
  return {
    key: "empresa",
    title: "Tu empresa",
    intro: intro ?? "Los datos de la sociedad o empresa sobre la que vamos a trabajar, y de quién nos lo pide.",
    fields: [
      {
        kind: "choice",
        key: "tipo",
        label: "¿Es una sociedad o una empresa individual?",
        required: true,
        options: [
          { value: "sociedad", label: "Sociedad", help: "S.A., S.R.L., sociedad de emprendimiento…" },
          { value: "empresa", label: "Empresa de un comerciante individual" },
        ],
      },
      { kind: "text", key: "nombre", label: "Nombre (denominación o razón social)", required: true },
      { kind: "text", key: "nombre_comercial", label: "Nombre comercial, si es distinto" },
      { kind: "text", key: "registro", label: "Número de registro en el Registro Mercantil", unsure: true, help: "Aparece en la patente de comercio." },
      { kind: "text", key: "nit", label: "NIT" },
      { kind: "file", key: "patente", label: "Patente de comercio (foto o PDF)", unsure: true },
      {
        kind: "file",
        key: "escritura",
        label: "Escritura constitutiva y sus modificaciones",
        help: "Si no la tienes a mano, la puedes subir después.",
        ...when("tipo", "sociedad"),
      },
      { kind: "info", key: "quien", title: "¿Quién nos lo pide?", body: "Necesitamos saber quién firma por la empresa." },
      { kind: "text", key: "solicitante", label: "Tu nombre completo", required: true },
      {
        kind: "choice",
        key: "cargo",
        label: "Tu cargo",
        required: true,
        options: [
          { value: "representante", label: "Representante legal o administrador" },
          { value: "propietario", label: "Propietario de la empresa individual" },
          { value: "socio", label: "Socio o accionista" },
          { value: "otro", label: "Otro (contador, gerente, asistente…)" },
        ],
      },
      { kind: "file", key: "solicitante_dpi", label: "Tu DPI", required: true },
      { kind: "file", key: "nombramiento", label: "Tu nombramiento de representante legal (inscrito)", unsure: true, ...when("cargo", "representante") },
    ],
  };
}

/** Lista abierta de documentos adicionales. */
export const otrosDocumentos = (label = "Otros documentos que nos ayuden"): Field => ({
  kind: "group",
  key: "documentos",
  label,
  help: "Opcional. Sube solo lo principal; el abogado te pedirá más si hace falta.",
  itemLabel: "Documento",
  min: 0,
  max: 10,
  fields: [
    { kind: "text", key: "que", label: "¿Qué es?", required: true, placeholder: "Ej.: contrato firmado, factura 101" },
    { kind: "file", key: "archivo", label: "Archivo", required: true },
  ],
});

/** Guía y elección de régimen fiscal (ISR e IVA). Se usa al constituir y al inscribir una empresa. */
export const regimenFiscalFields: Field[] = [
  {
    kind: "info",
    key: "guia_isr",
    title: "Impuesto sobre la renta (ISR): ¿qué régimen te conviene?",
    table: {
      head: ["Régimen", "Cómo funciona", "Te suele convenir si…"],
      rows: [
        ["Sobre las utilidades", "Pagas 25 % sobre la ganancia (ingresos menos costos y gastos). Se paga cada trimestre.", "Tienes muchos costos: inventario, planilla, alquileres."],
        [
          "Opcional simplificado sobre ingresos",
          "Pagas sobre lo que vendes, sin restar gastos: 5 % hasta Q 30,000 al mes y 7 % sobre lo que pase de esa cifra. Normalmente te lo retiene quien te paga.",
          "Tienes pocos costos, por ejemplo si vendes servicios.",
        ],
      ],
    },
    source: "Ley de Actualización Tributaria (Decreto 10-2012).",
  },
  {
    kind: "choice",
    key: "regimen_isr",
    label: "Régimen de ISR",
    required: true,
    unsure: true,
    options: [
      { value: "utilidades", label: "Sobre las utilidades" },
      { value: "simplificado", label: "Opcional simplificado sobre ingresos" },
    ],
  },
  {
    kind: "info",
    key: "guia_iva",
    title: "IVA: general o pequeño contribuyente",
    table: {
      head: ["Régimen", "Cómo funciona", "Te suele convenir si…"],
      rows: [
        ["General", "Cobras 12 % de IVA y puedes descontar el IVA de tus compras.", "Vendes a otras empresas o tienes muchas compras con factura."],
        [
          "Pequeño contribuyente",
          "Pagas 5 % sobre lo que vendes cada mes. Tus clientes no pueden usar tu factura como crédito fiscal. Tiene tope de ventas al año (125 salarios mínimos).",
          "Vas a vender poco al inicio y casi todos tus clientes son consumidores finales.",
        ],
      ],
    },
    source: "Ley del IVA, arts. 45 y 47, reformados por el Decreto 31-2024.",
  },
  {
    kind: "choice",
    key: "regimen_iva",
    label: "Régimen de IVA",
    required: true,
    unsure: true,
    options: [
      { value: "general", label: "General" },
      { value: "pequeno", label: "Pequeño contribuyente" },
    ],
  },
  { kind: "money", key: "ventas_mes", label: "¿Cuánto esperas vender al mes, más o menos? (Q)", help: "Nos ayuda a recomendarte el régimen." },
  {
    kind: "choice",
    key: "costos",
    label: "¿Vas a tener inventario, empleados o alquileres?",
    multiple: true,
    options: [
      { value: "inventario", label: "Inventario" },
      { value: "empleados", label: "Empleados" },
      { value: "alquiler", label: "Alquiler de local" },
      { value: "ninguno", label: "Nada de eso por ahora" },
    ],
  },
];

/** Aviso que acompaña a los formularios donde se mencionan otras personas. */
export const avisoTerceros: Field = {
  kind: "info",
  key: "aviso_terceros",
  title: "Sobre los datos de otras personas",
  body: "Danos solo los datos generales (nombre de la persona o empresa). No incluyas información personal o confidencial de otros si no es necesaria; el abogado te la pedirá si hace falta.",
};

/** Nombre de una contraparte, sin datos personales. */
export const contraparteFields = (label = "La otra parte"): Field[] => [
  {
    kind: "choice",
    key: "otra_tipo",
    label: `${label}: ¿es una persona o una empresa?`,
    required: true,
    unsure: true,
    options: [
      { value: "persona", label: "Una persona" },
      { value: "empresa", label: "Una empresa" },
    ],
  },
  { kind: "text", key: "otra_nombre", label: `${label}: nombre`, required: true, unsure: true },
];
