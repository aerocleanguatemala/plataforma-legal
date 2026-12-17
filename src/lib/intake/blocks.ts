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
  body: "Comparte de la otra parte solo lo necesario para el documento. No incluyas información confidencial de otras personas; si hace falta algo más, el abogado se lo pide directamente.",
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

/** Los datos de un inmueble como se documentan en Guatemala: ubicación y su inscripción registral. */
export function inmuebleFields(opts: { destino?: boolean } = {}): Field[] {
  return [
    {
      kind: "choice",
      key: "inm_tipo",
      label: "Tipo de inmueble",
      required: true,
      options: [
        { value: "casa", label: "Casa" },
        { value: "apartamento", label: "Apartamento" },
        { value: "terreno", label: "Terreno o lote" },
        { value: "local", label: "Local comercial" },
        { value: "oficina", label: "Oficina" },
        { value: "bodega", label: "Bodega o nave industrial" },
        { value: "finca", label: "Finca rústica o agrícola" },
        { value: "otro", label: "Otro" },
      ],
    },
    { kind: "textarea", key: "inm_direccion", label: "Dirección o ubicación", required: true, placeholder: "Calle o avenida, número, zona, municipio y departamento" },
    {
      kind: "info",
      key: "inm_registro_ayuda",
      title: "Inscripción en el Registro de la Propiedad",
      body: "Los números de finca, folio y libro aparecen en la escritura del inmueble o en su certificación del Registro General de la Propiedad (o del Segundo Registro, en Quetzaltenango). Si no los tienes, marca \"No sé\" y nosotros la pedimos.",
    },
    { kind: "text", key: "finca", label: "Número de finca", required: true, unsure: true },
    { kind: "text", key: "folio", label: "Folio", required: true, unsure: true },
    { kind: "text", key: "libro", label: "Libro (y de qué departamento)", required: true, unsure: true, placeholder: "Ej.: 345 de Guatemala" },
    { kind: "text", key: "inm_area", label: "Área o extensión", unsure: true, placeholder: "Ej.: 250 m² o 3 manzanas" },
    { kind: "file", key: "inm_documento", label: "Escritura o certificación registral del inmueble", unsure: true },
    {
      kind: "choice",
      key: "gravamenes",
      label: "¿El inmueble tiene hipoteca, embargo u otra anotación?",
      required: true,
      unsure: true,
      options: [
        { value: "no", label: "No, está libre" },
        { value: "si", label: "Sí" },
      ],
    },
    { kind: "textarea", key: "gravamenes_cual", label: "¿Cuál? (banco o acreedor y monto aproximado)", unsure: true, showIf: { key: "gravamenes", equals: "si" } },
    ...(opts.destino
      ? ([
          {
            kind: "choice",
            key: "destino",
            label: "¿Para qué se va a usar?",
            required: true,
            options: [
              { value: "vivienda", label: "Vivienda" },
              { value: "comercio", label: "Comercio o tienda" },
              { value: "oficina", label: "Oficina" },
              { value: "bodega", label: "Bodega o industria" },
              { value: "otro", label: "Otro" },
            ],
          },
          { kind: "text", key: "destino_otro", label: "¿Cuál?", required: true, showIf: { key: "destino", equals: "otro" } },
        ] as Field[])
      : []),
  ];
}

/** Garantía de una obligación: hipoteca (con los datos registrales), prenda, fiador o ninguna. */
export const garantiaFields: Field[] = [
  {
    kind: "choice",
    key: "garantia",
    label: "¿Con qué se garantiza?",
    required: true,
    unsure: true,
    options: [
      { value: "hipoteca", label: "Hipoteca sobre un inmueble" },
      { value: "prenda", label: "Prenda sobre un bien mueble", help: "Vehículo, maquinaria, inventario, equipo…" },
      { value: "fiador", label: "Un fiador" },
      { value: "ninguna", label: "Sin garantía" },
    ],
  },
  ...onlyIf("garantia", "hipoteca", [
    { kind: "textarea", key: "hip_inmueble", label: "Inmueble que se hipoteca (dirección)", required: true },
    { kind: "text", key: "hip_finca", label: "Finca, folio y libro", required: true, unsure: true, placeholder: "Ej.: finca 1234, folio 56, libro 789 de Guatemala" },
    { kind: "file", key: "hip_documento", label: "Escritura o certificación registral", unsure: true },
  ]),
  ...onlyIf("garantia", "prenda", [
    { kind: "textarea", key: "prenda_bien", label: "Bien que se da en prenda", required: true, help: "Si es un vehículo: marca, modelo, placa y chasis." },
    { kind: "money", key: "prenda_valor", label: "Valor aproximado del bien (Q)", unsure: true },
  ]),
  { kind: "text", key: "fiador", label: "Nombre del fiador", required: true, ...when("garantia", "fiador") },
];

/** Partes de un contrato: tu papel, si firmas por una empresa y el nombre de la otra parte. */
export function partesFields(roles: Option[], otra = "La otra parte"): Field[] {
  return [
    { kind: "choice", key: "papel", label: "Tú eres…", required: true, options: roles },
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
    avisoTerceros,
    ...contraparteFields(otra),
  ];
}

/** Paso con los documentos de quienes firman. `paso` es el paso donde están firma_como y otra_tipo. */
export function documentosStep(paso = "partes"): Step {
  return {
    key: "firmantes",
    title: "Documentos de quienes firman",
    fields: documentosFirmantes().map((f) =>
      f.showIf ? ({ ...f, showIf: { ...f.showIf, key: `${paso}.${f.showIf.key}` } } as Field) : f,
    ),
  };
}

/**
 * Documentos e identificación de quienes firman. El instrumento debe identificar a cada otorgante
 * (nombre, edad, estado civil, nacionalidad, profesión u oficio, domicilio y documento de identidad;
 * Código de Notariado, art. 29). Textos en BORRADOR por validar con la firma (pedido de Pablo, 14 dic 2026).
 * Usa las claves firma_como (persona/empresa) y otra_tipo (persona/empresa) del mismo paso.
 */
export function documentosFirmantes(): Field[] {
  return [
    {
      kind: "info",
      key: "docs_ayuda",
      title: "Para redactar sin volver a pedirte nada",
      body: "Con esto redactamos el documento sin volver a pedirte nada. Los datos de la otra parte súbelos solo si ya te los compartió; si no, se los pedimos nosotros antes de la firma.",
    },
    { kind: "file", key: "mi_dpi", label: "Tu DPI (ambos lados) o pasaporte", required: true, help: "Foto o PDF legible." },
    { kind: "text", key: "mi_estado_civil", label: "Tu estado civil", required: true },
    { kind: "text", key: "mi_profesion", label: "Tu profesión u oficio", required: true },
    { kind: "text", key: "mi_domicilio", label: "Departamento donde vives (domicilio)", required: true, placeholder: "Ej.: Guatemala" },
    ...onlyIf("firma_como", "empresa", [
      { kind: "file", key: "mi_nombramiento", label: "Tu nombramiento de representante legal (inscrito)", required: true, unsure: true },
      { kind: "file", key: "empresa_patente", label: "Patente de comercio de la empresa (o de sociedad)", unsure: true },
      { kind: "text", key: "empresa_nit", label: "NIT de la empresa", unsure: true },
    ]),
    { kind: "file", key: "otra_dpi", label: "DPI de la otra parte (o de su representante legal)", unsure: true, help: "Opcional. Solo si ya te lo compartió." },
    {
      kind: "textarea",
      key: "otra_datos",
      label: "Datos generales de la otra parte, si los tienes",
      unsure: true,
      placeholder: "Estado civil, profesión, domicilio, teléfono o correo para contactarla",
    },
    ...onlyIf("otra_tipo", "empresa", [
      { kind: "text", key: "otra_representante", label: "Nombre de su representante legal", unsure: true },
      { kind: "file", key: "otra_nombramiento", label: "Nombramiento de su representante legal", unsure: true, help: "Opcional." },
    ]),
    {
      kind: "group",
      key: "otros_firmantes",
      label: "¿Firma alguien más? (opcional)",
      help: "Por ejemplo un fiador o aval, el cónyuge, un copropietario o un testigo.",
      itemLabel: "Firmante",
      min: 0,
      max: 6,
      fields: [
        { kind: "text", key: "nombre", label: "Nombre completo", required: true },
        { kind: "text", key: "papel", label: "¿Por qué firma?", required: true, placeholder: "Ej.: fiador, cónyuge del vendedor" },
        { kind: "file", key: "dpi", label: "DPI", unsure: true },
      ],
    },
  ];
}
/** Accionistas que participan en una asamblea: sin ellos no se puede celebrar ni redactar el acta. */
export const accionistasAsamblea = (extra?: { showIf: ShowIf }): Field => ({
  kind: "group",
  key: "accionistas",
  label: "Accionistas de la sociedad",
  help: "Todos los accionistas, con sus acciones. Los necesitamos para celebrar la asamblea y redactar el acta.",
  itemLabel: "Accionista",
  min: 1,
  max: 30,
  ...extra,
  fields: [
    { kind: "text", key: "nombre", label: "Nombre (persona o sociedad)", required: true },
    { kind: "number", key: "acciones", label: "Número de acciones", min: 0, required: true, unsure: true },
    {
      kind: "choice",
      key: "asiste",
      label: "¿Cómo participa?",
      required: true,
      unsure: true,
      options: [
        { value: "persona", label: "En persona" },
        { value: "representado", label: "Por medio de un representante" },
        { value: "no", label: "No va a participar" },
      ],
    },
    { kind: "text", key: "representante", label: "Nombre del representante", required: true, showIf: { key: "asiste", equals: "representado" } },
    { kind: "file", key: "poder", label: "Poder o carta de representación", unsure: true, showIf: { key: "asiste", equals: "representado" } },
  ],
});

/** Miembros del consejo de administración (o administrador único). */
export const miembrosConsejo = (extra?: { showIf: ShowIf }): Field => ({
  kind: "group",
  key: "miembros",
  label: "Miembros del consejo de administración",
  itemLabel: "Miembro",
  min: 1,
  max: 15,
  ...extra,
  fields: [
    { kind: "text", key: "nombre", label: "Nombre completo", required: true },
    {
      kind: "choice",
      key: "cargo",
      label: "Cargo",
      required: true,
      options: [
        { value: "presidente", label: "Presidente" },
        { value: "vicepresidente", label: "Vicepresidente" },
        { value: "secretario", label: "Secretario" },
        { value: "tesorero", label: "Tesorero" },
        { value: "vocal", label: "Vocal" },
        { value: "otro", label: "Otro" },
      ],
    },
  ],
});
