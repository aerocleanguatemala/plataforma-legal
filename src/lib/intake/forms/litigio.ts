import type { IntakeForm } from "../types";
import { avisoTerceros, onlyIf, otrosDocumentos, personaOSociedad, when, yesNo } from "../blocks";

/**
 * Litigio: a propósito más corto. Buscamos un resumen que el abogado pueda analizar, no todo el expediente,
 * y el botón para hablar con un abogado va destacado (callFirst).
 * La contraparte ya se pidió al solicitar el servicio (sirve para revisar conflictos de interés).
 */

export const litigio: IntakeForm = {
  id: "litigio",
  title: "Cuéntanos tu caso",
  callFirst: true,
  services: [
    "evaluacion-inicial-de-caso",
    "litigio-civil-y-mercantil",
    "disputas-societarias",
    "litigio-laboral-defensa-del-empleador",
    "cobro-extrajudicial",
    "cobro-judicial-juicio-ejecutivo",
    "ejecucion-de-garantia-en-la-via-de-apremio-hipoteca-o-prenda",
    "desocupacion-de-inmueble-inquilino-que-no-se-quiere-salir",
    "contencioso-administrativo",
    "defensa-ante-la-sat-ajustes-multas-y-cobros",
    "defensa-ante-instituciones-de-gobierno-sanciones-y-resoluciones",
    "recurso-de-revocatoria",
    "recurso-de-reposicion",
    "recurso-de-casacion-en-lo-contencioso-administrativo",
    "recurso-de-casacion-civil",
    "amparo-e-inconstitucionalidad",
    "defensa-penal-de-empresas-y-directivos",
    "denuncia-o-querella-por-delitos-contra-la-empresa-estafa-apropiacion-falsedad",
    "arbitraje",
    "negociacion-y-mediacion",
  ],
  summary: [
    "Qué pasó, cuándo y qué quieres lograr",
    "Si tienes pruebas (contratos, facturas, correos, mensajes)",
    "Si ya hay un proceso abierto o una fecha límite",
    "Datos clave según el tipo de caso (monto, entidad, sanción…)",
  ],
  prefill: {
    "litigio-civil-y-mercantil": { caso: { area: "civil" } },
    "disputas-societarias": { caso: { area: "civil" } },
    "desocupacion-de-inmueble-inquilino-que-no-se-quiere-salir": { caso: { area: "civil" } },
    "litigio-laboral-defensa-del-empleador": { caso: { area: "laboral" } },
    "cobro-extrajudicial": { caso: { area: "cobros" } },
    "ejecucion-de-garantia-en-la-via-de-apremio-hipoteca-o-prenda": { caso: { area: "cobros" } },
    "cobro-judicial-juicio-ejecutivo": { caso: { area: "cobros" } },
    "contencioso-administrativo": { caso: { area: "administrativo" } },
    "defensa-ante-la-sat-ajustes-multas-y-cobros": { caso: { area: "administrativo" }, detalle: { adm_entidad: "SAT" } },
    "defensa-ante-instituciones-de-gobierno-sanciones-y-resoluciones": { caso: { area: "administrativo" } },
    "recurso-de-revocatoria": { caso: { area: "administrativo" } },
    "recurso-de-reposicion": { caso: { area: "administrativo" } },
    "recurso-de-casacion-en-lo-contencioso-administrativo": { caso: { area: "administrativo" } },
    "recurso-de-casacion-civil": { caso: { area: "civil" } },
    "amparo-e-inconstitucionalidad": { caso: { area: "constitucional" } },
    "defensa-penal-de-empresas-y-directivos": { caso: { area: "penal" }, detalle: { penal_posicion: "senalado" } },
    "denuncia-o-querella-por-delitos-contra-la-empresa-estafa-apropiacion-falsedad": { caso: { area: "penal" }, detalle: { penal_posicion: "victima" } },
    arbitraje: { caso: { area: "arbitraje" } },
    "negociacion-y-mediacion": { caso: { area: "arbitraje" } },
  },
  steps: [
    {
      key: "caso",
      title: "El caso",
      intro: "Un resumen es suficiente. El abogado te pedirá más detalles si los necesita.",
      fields: [
        {
          kind: "choice",
          key: "area",
          label: "¿De qué tipo es el problema?",
          required: true,
          unsure: true,
          options: [
            { value: "civil", label: "Civil o mercantil", help: "Contratos, socios, daños, incumplimientos." },
            { value: "laboral", label: "Laboral", help: "Con un trabajador o extrabajador." },
            { value: "cobros", label: "Cobro de una deuda" },
            { value: "administrativo", label: "Con una entidad de gobierno", help: "SAT, municipalidad, ministerio…" },
            { value: "constitucional", label: "Amparo o inconstitucionalidad" },
            { value: "penal", label: "Penal económico", help: "Estafa, apropiación indebida, falsedad de documentos." },
            { value: "arbitraje", label: "Arbitraje, mediación o negociación" },
          ],
        },
        {
          kind: "info",
          key: "aviso_penal",
          title: "Qué casos penales atendemos",
          body: "Atendemos asuntos penales de naturaleza económica y empresarial. No llevamos casos de delitos contra la vida o la integridad de las personas.",
          ...when("area", "penal"),
        },
        { kind: "textarea", key: "relato", label: "¿Qué pasó y cuándo?", required: true, help: "En tus palabras, unas pocas líneas." },
        { kind: "textarea", key: "objetivo", label: "¿Qué quieres lograr?", required: true, placeholder: "Ej.: que me paguen, llegar a un acuerdo, defenderme de una demanda" },
        avisoTerceros,
      ],
    },
    {
      key: "detalle",
      title: "Datos clave",
      fields: [
        // Cobros
        ...onlyIf("caso.area", "cobros", [
          { kind: "money", key: "cobro_monto", label: "¿Cuánto te deben? (Q)", required: true },
          { kind: "date", key: "cobro_desde", label: "¿Desde cuándo se debe? (fecha de vencimiento)", required: true, unsure: true },
          {
            kind: "choice",
            key: "cobro_documento",
            label: "¿Qué documento respalda la deuda?",
            required: true,
            multiple: true,
            unsure: true,
            options: [
              { value: "factura", label: "Factura" },
              { value: "pagare", label: "Pagaré o letra de cambio" },
              { value: "cheque", label: "Cheque rechazado" },
              { value: "contrato", label: "Contrato" },
              { value: "otro", label: "Otro" },
            ],
          },
          { kind: "textarea", key: "cobro_gestiones", label: "¿Qué gestiones de cobro ya hiciste?", placeholder: "Ej.: llamadas, correos, carta" },
        ]),
        // Administrativo
        ...onlyIf("caso.area", "administrativo", [
          { kind: "text", key: "adm_entidad", label: "¿Qué entidad?", required: true, placeholder: "Ej.: SAT, Municipalidad de Guatemala" },
          { kind: "textarea", key: "adm_sancion", label: "¿Qué sanción o decisión te impusieron y por qué?", required: true },
          { kind: "money", key: "adm_monto", label: "Monto involucrado (Q)", unsure: true },
          {
            kind: "date",
            key: "adm_notificacion",
            label: "¿Cuándo te notificaron la resolución?",
            required: true,
            unsure: true,
            help: "Los recursos tienen plazos cortos. Con esta fecha el abogado revisa cuánto tiempo queda.",
          },
          { kind: "file", key: "adm_resolucion", label: "Resolución o notificación", unsure: true },
        ]),
        // Laboral
        ...onlyIf("caso.area", "laboral", [
          { kind: "text", key: "lab_puesto", label: "Puesto del trabajador", required: true },
          { kind: "date", key: "lab_inicio", label: "¿Cuándo empezó a trabajar?", unsure: true },
          { kind: "date", key: "lab_fin", label: "¿Cuándo terminó la relación, si ya terminó?" },
          {
            kind: "choice",
            key: "lab_etapa",
            label: "¿En qué está el asunto?",
            required: true,
            unsure: true,
            options: [
              { value: "conflicto", label: "Solo hay un conflicto, sin denuncia" },
              { value: "inspeccion", label: "Hay una citación de la Inspección de Trabajo" },
              { value: "demanda", label: "Ya hay una demanda en un juzgado" },
            ],
          },
        ]),
        // Constitucional
        ...onlyIf("caso.area", "constitucional", [
          { kind: "textarea", key: "const_acto", label: "¿Qué decisión, ley o acto te afecta y de qué autoridad?", required: true },
          { kind: "date", key: "const_notificacion", label: "¿Cuándo te enteraste o te notificaron?", required: true, unsure: true, help: "El amparo tiene plazos cortos." },
        ]),
        // Penal
        ...onlyIf("caso.area", "penal", [
          {
            kind: "choice",
            key: "penal_posicion",
            label: "Tu posición",
            required: true,
            options: [
              { value: "victima", label: "Mi empresa o yo fuimos víctimas" },
              { value: "senalado", label: "Me señalan a mí o a mi empresa" },
            ],
          },
          {
            kind: "choice",
            key: "penal_tipo",
            label: "Tipo de asunto",
            required: true,
            unsure: true,
            options: [
              { value: "estafa", label: "Estafa" },
              { value: "apropiacion", label: "Apropiación indebida" },
              { value: "falsedad", label: "Falsedad de documentos" },
              { value: "otro", label: "Otro delito económico" },
            ],
          },
          { kind: "money", key: "penal_monto", label: "Monto involucrado (Q)", unsure: true },
        ]),
        // Arbitraje
        ...onlyIf("caso.area", "arbitraje", [
          { kind: "choice", key: "arb_clausula", label: "¿El contrato tiene cláusula de arbitraje?", unsure: true, options: yesNo },
          { kind: "money", key: "arb_monto", label: "Monto en disputa (Q)", unsure: true },
        ]),
        // Civil
        ...onlyIf("caso.area", "civil", [{ kind: "money", key: "civil_monto", label: "Monto en disputa (Q), si lo hay", unsure: true }]),
        // Todos
        { kind: "choice", key: "proceso", label: "¿Ya hay un proceso abierto (juzgado, Ministerio Público o entidad)?", required: true, unsure: true, options: yesNo },
        ...onlyIf("proceso", "si", [
          { kind: "text", key: "proceso_donde", label: "¿Dónde?", required: true, placeholder: "Ej.: Juzgado Quinto de Primera Instancia Civil" },
          { kind: "text", key: "proceso_numero", label: "Número de expediente", unsure: true },
        ]),
        { kind: "choice", key: "plazo", label: "¿Te notificaron algo con fecha límite?", required: true, unsure: true, options: yesNo },
        { kind: "date", key: "plazo_fecha", label: "¿Cuándo te notificaron?", required: true, ...when("plazo", "si"), help: "Si es urgente, usa también el botón para que te llamemos." },
      ],
    },
    {
      key: "pruebas",
      title: "Pruebas",
      fields: [
        {
          kind: "choice",
          key: "tiene",
          label: "¿Qué pruebas tienes?",
          required: true,
          multiple: true,
          options: [
            { value: "contratos", label: "Contratos" },
            { value: "facturas", label: "Facturas o recibos" },
            { value: "correos", label: "Correos o mensajes" },
            { value: "fotos", label: "Fotos o videos" },
            { value: "testigos", label: "Testigos" },
            { value: "ninguna", label: "Ninguna por ahora" },
          ],
        },
        otrosDocumentos("Sube las pruebas principales"),
      ],
    },
  ],
};

/* ---------------- Notariado y mandatos ---------------- */

export const mandato: IntakeForm = {
  id: "mandato",
  title: "Datos para el mandato",
  services: ["mandato-especial", "mandato-general-o-judicial-con-representacion", "revocatoria-de-mandato"],
  summary: ["Quién da el poder (mandante) y sus documentos", "Quién lo recibe (mandatario)", "Para qué es y por cuánto tiempo", "El mandato a revocar, si es revocatoria"],
  prefill: {
    "mandato-especial": { mandato: { tipo: "especial" } },
    "revocatoria-de-mandato": { mandato: { tipo: "revocatoria" } },
  },
  steps: [
    { key: "mandante", title: "Quién da el poder", fields: personaOSociedad("Quien da el poder, ¿es una persona o una sociedad?") },
    {
      key: "mandato",
      title: "El mandato",
      fields: [
        {
          kind: "choice",
          key: "tipo",
          label: "¿Qué necesitas?",
          required: true,
          unsure: true,
          options: [
            { value: "general", label: "Mandato general", help: "Para administrar en general los bienes o negocios." },
            { value: "general_representacion", label: "Mandato general con representación", help: "Además, para representar a la persona o empresa ante terceros." },
            { value: "judicial", label: "Mandato judicial", help: "Para actuar en juicios y procesos en tu nombre." },
            { value: "especial", label: "Mandato especial", help: "Para un acto específico: vender un inmueble, firmar un contrato, cobrar." },
            { value: "especial_representacion", label: "Mandato especial con representación" },
            { value: "revocatoria", label: "Revocar (anular) un poder que ya di" },
          ],
        },
        ...onlyIf("tipo", ["general", "general_representacion", "judicial", "especial", "especial_representacion"], [
          {
            kind: "group",
            key: "mandatarios",
            label: "¿A quién le das el poder?",
            itemLabel: "Mandatario",
            min: 1,
            max: 5,
            fields: [
              { kind: "text", key: "nombre", label: "Nombre completo", required: true },
              { kind: "file", key: "dpi", label: "DPI", required: true, unsure: true },
            ],
          },
          {
            kind: "choice",
            key: "conjunto",
            label: "Si son varios, ¿cómo actúan?",
            options: [
              { value: "separado", label: "Cada uno por separado" },
              { value: "conjunto", label: "Todos juntos" },
            ],
          },
          { kind: "textarea", key: "facultades", label: "¿Para qué es el poder?", required: true, help: "En tus palabras; el abogado redacta las facultades." },
          {
            kind: "choice",
            key: "especiales",
            label: "¿Debe permitir alguna de estas cosas?",
            help: "Estas facultades deben quedar escritas expresamente.",
            multiple: true,
            unsure: true,
            options: [
              { value: "vender", label: "Vender o comprar bienes" },
              { value: "gravar", label: "Hipotecar o dar en garantía" },
              { value: "prestamos", label: "Pedir préstamos o firmar títulos de crédito" },
              { value: "transigir", label: "Llegar a acuerdos o desistir en juicios" },
              { value: "bancos", label: "Manejar cuentas bancarias" },
              { value: "sustituir", label: "Pasar el poder a otra persona (sustituir)" },
            ],
          },
          { kind: "text", key: "plazo", label: "¿Por cuánto tiempo?", unsure: true },
          { kind: "choice", key: "extranjero", label: "¿Se va a usar fuera de Guatemala?", unsure: true, options: yesNo },
        ]),
        ...onlyIf("tipo", "revocatoria", [
          { kind: "text", key: "revoca_quien", label: "¿A quién se le había dado el poder?", required: true },
          { kind: "file", key: "revoca_mandato", label: "El mandato que se revoca (testimonio o razón de registro)", unsure: true },
          { kind: "text", key: "revoca_registro", label: "Número de registro del mandato", unsure: true },
        ]),
      ],
    },
  ],
};

export const notarial: IntakeForm = {
  id: "notarial",
  title: "Datos para el documento notarial",
  services: [
    "legalizacion-de-firmas-y-actas-notariales-simples",
    "legalizacion-de-documentos-copias",
    "declaracion-jurada",
    "protocolizacion-de-documentos-del-extranjero",
  ],
  summary: ["Persona de contacto", "Qué quieres documentar", "Quiénes comparecen con su DPI", "Fecha en que lo necesitas y borrador"],
  prefill: {
    "legalizacion-de-documentos-copias": { documento: { tipo: "legalizacion" } },
    "declaracion-jurada": { documento: { tipo: "declaracion" } },
    "protocolizacion-de-documentos-del-extranjero": { documento: { tipo: "protocolizacion" } },
  },
  steps: [
    {
      key: "documento",
      title: "El documento",
      fields: [
        { kind: "text", key: "contacto", label: "Persona de contacto", required: true },
        { kind: "tel", key: "telefono", label: "Teléfono de contacto", required: true },
        {
          kind: "choice",
          key: "tipo",
          label: "¿Qué necesitas?",
          required: true,
          unsure: true,
          options: [
            { value: "legalizacion", label: "Legalizar firmas o una copia" },
            { value: "acta", label: "Un acta notarial (hacer constar un hecho)" },
            { value: "declaracion", label: "Una declaración jurada" },
            { value: "protocolizacion", label: "Protocolizar un documento del extranjero" },
            { value: "otro", label: "Otro" },
          ],
        },
        { kind: "textarea", key: "que", label: "¿Qué quieres documentar?", required: true, help: "En tus palabras." },
        ...onlyIf("tipo", "protocolizacion", [
          { kind: "text", key: "pais", label: "País de origen del documento", required: true },
          { kind: "choice", key: "apostilla", label: "¿Está apostillado o legalizado?", required: true, unsure: true, options: yesNo },
          { kind: "choice", key: "espanol", label: "¿Está en español?", required: true, options: yesNo },
        ]),
        {
          kind: "group",
          key: "comparecientes",
          label: "Quiénes firman o comparecen",
          itemLabel: "Persona",
          min: 0,
          max: 10,
          fields: [
            { kind: "text", key: "nombre", label: "Nombre completo", required: true },
            { kind: "file", key: "dpi", label: "DPI o pasaporte", required: true, unsure: true },
          ],
        },
        { kind: "date", key: "para_cuando", label: "¿Para cuándo lo necesitas?" },
        { kind: "file", key: "borrador", label: "Documento, borrador o modelo", unsure: true },
      ],
    },
  ],
};

/* ---------------- Asesoría ---------------- */

export const asesoria: IntakeForm = {
  id: "asesoria",
  title: "Prepara tu consulta",
  callFirst: true,
  services: ["consulta-legal-por-hora", "carta-de-abogado-requerimiento-o-respuesta", "diagnostico-legal-de-la-empresa", "acompanamiento-legal-en-negociaciones"],
  summary: ["El tema y tus preguntas", "Documentos relacionados", "Para una carta: a quién va y qué se reclama o responde"],
  prefill: {
    "carta-de-abogado-requerimiento-o-respuesta": { consulta: { tipo: "carta" } },
    "diagnostico-legal-de-la-empresa": { consulta: { tipo: "diagnostico" } },
  },
  steps: [
    {
      key: "consulta",
      title: "Tu consulta",
      fields: [
        {
          kind: "choice",
          key: "tipo",
          label: "¿Qué necesitas?",
          required: true,
          options: [
            { value: "consulta", label: "Una consulta con un abogado" },
            { value: "carta", label: "Una carta de abogado" },
            { value: "diagnostico", label: "Una revisión legal de mi empresa" },
          ],
        },
        ...onlyIf("tipo", "consulta", [
          { kind: "text", key: "tema", label: "Tema", required: true },
          { kind: "textarea", key: "preguntas", label: "¿Qué preguntas quieres resolver?", required: true },
          {
            kind: "choice",
            key: "modalidad",
            label: "¿Cómo prefieres la reunión?",
            options: [
              { value: "video", label: "Videollamada" },
              { value: "presencial", label: "En persona" },
              { value: "telefono", label: "Por teléfono" },
            ],
          },
        ]),
        ...onlyIf("tipo", "carta", [
          {
            kind: "choice",
            key: "carta_tipo",
            label: "¿Qué carta?",
            required: true,
            options: [
              { value: "requerir", label: "Requerir algo (un pago, que cumplan algo)" },
              { value: "responder", label: "Responder una carta que recibí" },
            ],
          },
          { kind: "text", key: "destinatario", label: "¿A quién va dirigida? (persona o empresa)", required: true },
          { kind: "textarea", key: "reclamo", label: "¿Qué se reclama o se responde?", required: true },
          { kind: "money", key: "monto", label: "Monto, si lo hay (Q)" },
          { kind: "file", key: "recibida", label: "La carta que recibiste", required: true, ...when("carta_tipo", "responder") },
        ]),
        ...onlyIf("tipo", "diagnostico", [
          { kind: "text", key: "empresa", label: "Nombre de la empresa", required: true },
          { kind: "number", key: "empleados", label: "¿Cuántos empleados tiene?", min: 0 },
          {
            kind: "choice",
            key: "areas",
            label: "¿Qué te preocupa más?",
            multiple: true,
            options: [
              { value: "societario", label: "Papeles de la sociedad (actas, libros, nombramientos)" },
              { value: "contratos", label: "Contratos con clientes y proveedores" },
              { value: "laboral", label: "Temas laborales" },
              { value: "fiscal", label: "Impuestos" },
              { value: "marcas", label: "Marcas" },
              { value: "todo", label: "No sé, quiero una revisión general" },
            ],
          },
        ]),
        avisoTerceros,
        otrosDocumentos(),
      ],
    },
  ],
};

export const litigioForms = [litigio, mandato, notarial, asesoria];
