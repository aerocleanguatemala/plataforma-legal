import type { Field, IntakeForm } from "../types";

/**
 * Constitución de sociedades. Campos según lo que pidió Pablo (10 dic 2026) y la propuesta revisada:
 * https://claude.ai/artifact/6f4g4h4BPtGfiwW6BXon1c
 * Costos y reglas citadas: Registro Mercantil (inscripción de sociedades), Código de Comercio arts. 89 y 162,
 * Ley de Actualización Tributaria (ISR) y Ley del IVA arts. 45 y 47 (reformados por Decreto 31-2024).
 */

const persona = (prefix: string): Field[] => [
  { kind: "text", key: "nombre", label: `Nombre completo${prefix}`, required: true },
  { kind: "file", key: "dpi", label: "DPI (ambos lados) o pasaporte", required: true, help: "Foto o PDF legible." },
];

export const constitucionSociedad: IntakeForm = {
  id: "constitucion-sociedad",
  title: "Datos para constituir tu sociedad",
  services: [
    "constitucion-de-sociedad-anonima",
    "constitucion-de-sociedad-de-responsabilidad-limitada",
    "constitucion-de-sociedad-emergente-o-de-emprendimiento",
  ],
  summary: [
    "Nombre de la sociedad y nombre comercial",
    "A qué se va a dedicar y dónde va a funcionar",
    "Capital autorizado y aporte inicial",
    "Socios fundadores con su DPI (o los datos de la sociedad socia y su representante)",
    "Administrador, representante legal y gerentes",
    "Régimen de impuestos (te ayudamos a elegir)",
    "Datos y DPI del contador",
  ],
  steps: [
    {
      key: "sociedad",
      title: "La sociedad",
      intro: "Cuéntanos lo básico de la empresa. Si algo no lo tienes claro, marca \"No sé\" y lo vemos con el abogado.",
      fields: [
        {
          kind: "text",
          key: "denominacion",
          label: "Nombre de la sociedad (denominación o razón social)",
          placeholder: "Ej.: Aeroclean, S.A.",
          required: true,
          help: "Así aparecerá en la escritura y en el Registro Mercantil.",
        },
        {
          kind: "text",
          key: "denominacion_alternas",
          label: "Otras dos opciones de nombre, por si la primera ya está tomada",
          placeholder: "Ej.: Aeroclean Guatemala, S.A. / Aerolimpio, S.A.",
        },
        {
          kind: "text",
          key: "nombre_comercial",
          label: "Nombre comercial",
          required: true,
          help: "El nombre con el que te conocerán tus clientes. Puede ser distinto al de la sociedad.",
        },
        {
          kind: "textarea",
          key: "giro",
          label: "¿A qué se va a dedicar la empresa?",
          required: true,
          help: "En tus palabras, por ejemplo: \"venta e instalación de aires acondicionados\". El abogado redacta el objeto legal.",
        },
        {
          kind: "textarea",
          key: "direccion",
          label: "Dirección comercial",
          required: true,
          placeholder: "Calle o avenida, número, zona, municipio y departamento",
        },
        {
          kind: "money",
          key: "capital_autorizado",
          label: "Capital autorizado (Q)",
          suggested: 499999.99,
          required: true,
          unsure: true,
          help: "Lo usual es Q 499,999.99. Desde Q 500,000 el Registro Mercantil cobra 8.5 por millar del capital autorizado (máximo Q 40,000).",
        },
        {
          kind: "money",
          key: "capital_pagado",
          label: "¿Cuánto aportan los socios al inicio? (Q)",
          required: true,
          unsure: true,
          help: "Al suscribir acciones se paga al menos el 25 % de su valor (art. 89 del Código de Comercio).",
        },
      ],
    },
    {
      key: "socios",
      title: "Socios fundadores",
      intro: "Agrega a cada socio. Puede ser una persona o una sociedad que ya exista.",
      fields: [
        {
          kind: "group",
          key: "socios",
          label: "Socios",
          itemLabel: "Socio",
          min: 1,
          max: 20,
          fields: [
            {
              kind: "choice",
              key: "tipo",
              label: "Tipo de socio",
              required: true,
              options: [
                { value: "individual", label: "Persona individual" },
                { value: "sociedad", label: "Una sociedad" },
              ],
            },
            ...persona("").map((f) => ({ ...f, showIf: { key: "tipo", equals: "individual" } })),
            { kind: "text", key: "nacionalidad", label: "Nacionalidad", showIf: { key: "tipo", equals: "individual" } },
            { kind: "text", key: "profesion", label: "Profesión u oficio", showIf: { key: "tipo", equals: "individual" } },
            { kind: "text", key: "estado_civil", label: "Estado civil", showIf: { key: "tipo", equals: "individual" } },
            { kind: "text", key: "sociedad_nombre", label: "Nombre de la sociedad socia", required: true, showIf: { key: "tipo", equals: "sociedad" } },
            { kind: "text", key: "representante", label: "Nombre de su representante legal", required: true, showIf: { key: "tipo", equals: "sociedad" } },
            { kind: "file", key: "representante_dpi", label: "DPI del representante legal", required: true, showIf: { key: "tipo", equals: "sociedad" } },
            {
              kind: "file",
              key: "representante_nombramiento",
              label: "Nombramiento del representante legal (inscrito)",
              required: true,
              showIf: { key: "tipo", equals: "sociedad" },
            },
            { kind: "number", key: "participacion", label: "Participación", suffix: "%", min: 0, max: 100, unsure: true, required: true },
          ],
        },
      ],
    },
    {
      key: "administracion",
      title: "Administración",
      fields: [
        {
          kind: "choice",
          key: "forma",
          label: "¿Quién va a administrar la sociedad?",
          required: true,
          unsure: true,
          options: [
            { value: "unico", label: "Un administrador único", help: "Una sola persona decide y representa a la sociedad." },
            { value: "consejo", label: "Un consejo de administración", help: "Varias personas deciden juntas." },
          ],
          help: "Los administradores se nombran por un máximo de 3 años y pueden ser reelectos (art. 162 del Código de Comercio).",
        },
        { kind: "text", key: "administrador", label: "Nombre del administrador único o del presidente del consejo", required: true },
        { kind: "file", key: "administrador_dpi", label: "DPI del administrador", help: "Si es uno de los socios y ya subiste su DPI, no hace falta de nuevo." },
        {
          kind: "choice",
          key: "rep_mismo",
          label: "¿El representante legal es la misma persona?",
          required: true,
          options: [
            { value: "si", label: "Sí" },
            { value: "no", label: "No, es otra persona" },
          ],
        },
        { kind: "text", key: "representante", label: "Nombre del representante legal", required: true, showIf: { key: "rep_mismo", equals: "no" } },
        { kind: "file", key: "representante_dpi", label: "DPI del representante legal", required: true, showIf: { key: "rep_mismo", equals: "no" } },
        {
          kind: "group",
          key: "gerentes",
          label: "Gerentes (opcional)",
          help: "Puedes tener varios gerentes para distintas funciones: general, financiero, de operaciones…",
          itemLabel: "Gerente",
          min: 0,
          max: 10,
          fields: [
            { kind: "text", key: "nombre", label: "Nombre completo", required: true },
            { kind: "text", key: "funcion", label: "Función", placeholder: "Ej.: Gerente general", required: true },
            { kind: "file", key: "dpi", label: "DPI", required: true },
          ],
        },
      ],
    },
    {
      key: "impuestos",
      title: "Impuestos",
      intro: "El régimen se elige al inscribir la sociedad en la SAT y solo se puede cambiar para el siguiente período. Si no sabes cuál te conviene, te ayudamos.",
      fields: [
        {
          kind: "info",
          key: "guia_isr",
          title: "Impuesto sobre la renta (ISR): ¿qué régimen te conviene?",
          table: {
            head: ["Régimen", "Cómo funciona", "Te suele convenir si…"],
            rows: [
              ["Sobre las utilidades", "Pagas 25 % sobre la ganancia (ingresos menos costos y gastos). Se paga cada trimestre.", "Tienes muchos costos: inventario, planilla, alquileres."],
              ["Opcional simplificado sobre ingresos", "Pagas sobre lo que vendes, sin restar gastos: 5 % hasta Q 30,000 al mes y 7 % sobre lo que pase de esa cifra. Normalmente te lo retiene quien te paga.", "Tienes pocos costos, por ejemplo si vendes servicios."],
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
              ["Pequeño contribuyente", "Pagas 5 % sobre lo que vendes cada mes. Tus clientes no pueden usar tu factura como crédito fiscal. Tiene tope de ventas al año (125 salarios mínimos).", "Vas a vender poco al inicio y casi todos tus clientes son consumidores finales."],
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
      ],
    },
    {
      key: "contador",
      title: "Contador",
      intro: "El contador y el representante legal deben tener agencia virtual de la SAT activa y sus huellas registradas: el Registro Mercantil lo pide para inscribir la sociedad en el RTU.",
      fields: [
        {
          kind: "choice",
          key: "tiene",
          label: "¿Ya tienes contador?",
          required: true,
          options: [
            { value: "si", label: "Sí" },
            { value: "no", label: "Todavía no", help: "Te podemos recomendar uno." },
          ],
        },
        { kind: "text", key: "nombre", label: "Nombre del contador", required: true, showIf: { key: "tiene", equals: "si" } },
        { kind: "file", key: "dpi", label: "DPI del contador", required: true, showIf: { key: "tiene", equals: "si" } },
        { kind: "tel", key: "telefono", label: "Teléfono del contador", showIf: { key: "tiene", equals: "si" } },
        { kind: "email", key: "correo", label: "Correo del contador", showIf: { key: "tiene", equals: "si" } },
      ],
    },
  ],
};
