import type { IntakeForm } from "../types";
import { empresaStep, onlyIf, otrosDocumentos, personaOSociedad, regimenFiscalFields, when, yesNo } from "../blocks";

/** Registro mercantil y fiscal (empresas individuales, patentes, SAT, sucursales, garantías). */

export const inscripcionEmpresa: IntakeForm = {
  id: "inscripcion-empresa",
  title: "Datos para inscribir tu empresa",
  services: ["inscripcion-de-comerciante-individual-y-empresa"],
  summary: ["Datos y DPI del propietario", "Nombre comercial, actividad y dirección", "Capital de la empresa", "Régimen de impuestos (te ayudamos a elegir)"],
  steps: [
    {
      key: "titular",
      title: "El propietario",
      intro: "Quién será el dueño de la empresa.",
      fields: [
        ...personaOSociedad("¿La empresa es de una persona o de una sociedad?"),
        { kind: "text", key: "nit", label: "NIT del propietario", unsure: true },
        { kind: "file", key: "recibo", label: "Recibo de luz, agua o teléfono (menos de 3 meses)", unsure: true },
      ],
    },
    {
      key: "empresa",
      title: "La empresa",
      fields: [
        { kind: "text", key: "nombre_comercial", label: "Nombre comercial", required: true, help: "El nombre con el que te conocerán tus clientes." },
        { kind: "text", key: "alternas", label: "Otras dos opciones, por si la primera ya está tomada" },
        { kind: "textarea", key: "actividad", label: "¿A qué se va a dedicar?", required: true },
        { kind: "textarea", key: "direccion", label: "Dirección de la empresa", required: true, placeholder: "Calle o avenida, número, zona, municipio y departamento" },
        { kind: "date", key: "inicio", label: "¿Desde cuándo opera o va a operar?" },
        { kind: "money", key: "capital", label: "Capital de la empresa (Q)", unsure: true, help: "El valor de lo que inviertes en el negocio." },
      ],
    },
    { key: "impuestos", title: "Impuestos", intro: "Si ya estás inscrito en la SAT, elige el régimen que ya tienes.", fields: regimenFiscalFields },
  ],
};

export const tramiteEmpresa: IntakeForm = {
  id: "tramite-empresa",
  title: "Datos para el trámite de tu empresa",
  services: [
    "patente-de-comercio-gestion-separada",
    "reposicion-de-patente-de-comercio",
    "cancelacion-de-empresa-o-comerciante-individual",
    "cambio-de-domicilio-fiscal",
    "inscripcion-o-actualizacion-ante-sat-nit-rtu",
  ],
  summary: ["Datos de la empresa y su patente", "Quién lo pide", "Qué trámite necesitas y los datos nuevos"],
  prefill: {
    "patente-de-comercio-gestion-separada": { tramite: { que: "patente" } },
    "reposicion-de-patente-de-comercio": { tramite: { que: "reposicion" } },
    "cancelacion-de-empresa-o-comerciante-individual": { tramite: { que: "cancelacion" } },
    "cambio-de-domicilio-fiscal": { tramite: { que: "domicilio_fiscal" } },
    "inscripcion-o-actualizacion-ante-sat-nit-rtu": { tramite: { que: "sat" } },
  },
  steps: [
    empresaStep(),
    {
      key: "tramite",
      title: "El trámite",
      fields: [
        {
          kind: "choice",
          key: "que",
          label: "¿Qué necesitas?",
          required: true,
          options: [
            { value: "patente", label: "Obtener la patente de comercio" },
            { value: "reposicion", label: "Reponer una patente perdida o dañada" },
            { value: "cancelacion", label: "Cancelar (cerrar) la empresa" },
            { value: "domicilio_fiscal", label: "Cambiar el domicilio fiscal en la SAT" },
            { value: "sat", label: "Inscribirme o actualizar datos en la SAT (NIT, RTU)" },
          ],
        },
        ...onlyIf("que", "reposicion", [
          {
            kind: "choice",
            key: "reposicion_motivo",
            label: "¿Qué pasó con la patente?",
            required: true,
            options: [
              { value: "extravio", label: "Se perdió" },
              { value: "robo", label: "La robaron" },
              { value: "deterioro", label: "Se dañó" },
            ],
          },
          { kind: "file", key: "denuncia", label: "Denuncia, si la hiciste", unsure: true },
        ]),
        ...onlyIf("que", "cancelacion", [
          { kind: "date", key: "cierre", label: "¿Desde cuándo dejó de operar?", unsure: true },
          {
            kind: "choice",
            key: "pendientes",
            label: "¿La empresa todavía tiene…?",
            multiple: true,
            options: [
              { value: "empleados", label: "Empleados" },
              { value: "sat", label: "Impuestos pendientes" },
              { value: "nada", label: "Nada pendiente" },
            ],
          },
        ]),
        ...onlyIf("que", "domicilio_fiscal", [
          { kind: "textarea", key: "direccion_nueva", label: "Nueva dirección fiscal", required: true },
          { kind: "date", key: "desde", label: "¿Desde cuándo?" },
        ]),
        ...onlyIf("que", "sat", [
          { kind: "textarea", key: "sat_detalle", label: "¿Qué hay que inscribir o actualizar?", required: true, placeholder: "Ej.: agregar una actividad, cambiar el contador, actualizar el representante" },
          { kind: "choice", key: "agencia", label: "¿Tienes agencia virtual de la SAT activa?", unsure: true, options: yesNo },
        ]),
        { kind: "text", key: "contador", label: "Nombre y teléfono del contador", unsure: true },
        otrosDocumentos(),
      ],
    },
  ],
};

export const sucursalExtranjera: IntakeForm = {
  id: "sucursal-extranjera",
  title: "Datos para inscribir la sucursal",
  services: ["inscripcion-de-sucursal-de-sociedad-extranjera"],
  summary: ["Datos de la sociedad extranjera", "Documentos constitutivos apostillados", "Representante en Guatemala", "Actividad, dirección y capital asignado"],
  steps: [
    {
      key: "matriz",
      title: "La sociedad extranjera",
      fields: [
        { kind: "text", key: "nombre", label: "Nombre de la sociedad", required: true },
        { kind: "text", key: "pais", label: "País donde se constituyó", required: true },
        { kind: "file", key: "documentos", label: "Escritura o acta constitutiva y estatutos", required: true, unsure: true },
        {
          kind: "choice",
          key: "apostilla",
          label: "¿Los documentos están apostillados o legalizados?",
          required: true,
          unsure: true,
          options: yesNo,
        },
        { kind: "choice", key: "idioma", label: "¿Están en español?", required: true, options: yesNo },
        { kind: "file", key: "acuerdo", label: "Acuerdo que autoriza abrir la sucursal en Guatemala", unsure: true },
      ],
    },
    {
      key: "sucursal",
      title: "La sucursal",
      fields: [
        { kind: "textarea", key: "actividad", label: "¿A qué se dedicará en Guatemala?", required: true },
        { kind: "textarea", key: "direccion", label: "Dirección en Guatemala", required: true },
        { kind: "money", key: "capital", label: "Capital asignado a la sucursal (Q)", unsure: true },
        { kind: "text", key: "representante", label: "Representante en Guatemala", required: true },
        { kind: "file", key: "representante_dpi", label: "DPI o pasaporte del representante", required: true },
      ],
    },
  ],
};

export const garantiaMobiliaria: IntakeForm = {
  id: "garantia-mobiliaria",
  title: "Datos para inscribir la garantía",
  services: ["inscripcion-de-garantia-mobiliaria"],
  summary: ["Quién da la garantía y quién la recibe", "Bien en garantía y monto", "Contrato de garantía"],
  steps: [
    {
      key: "garantia",
      title: "La garantía",
      fields: [
        {
          kind: "choice",
          key: "papel",
          label: "Tú eres…",
          required: true,
          options: [
            { value: "acreedor", label: "Quien presta o vende a crédito (acreedor)" },
            { value: "deudor", label: "Quien da la garantía (deudor)" },
          ],
        },
        { kind: "text", key: "otra_parte", label: "Nombre de la otra parte (persona o empresa)", required: true },
        { kind: "textarea", key: "bien", label: "¿Qué bien queda en garantía?", required: true, help: "Ej.: inventario, maquinaria, vehículos, cuentas por cobrar." },
        { kind: "money", key: "monto", label: "Monto garantizado (Q)", required: true },
        { kind: "file", key: "contrato", label: "Contrato de garantía", unsure: true },
        otrosDocumentos(),
      ],
    },
  ],
};

/* ---------------- Propiedad intelectual ---------------- */

const AVISO_MARCAS = {
  kind: "info" as const,
  key: "que_no",
  title: "Lo que no se puede registrar",
  body: "Palabras genéricas (\"Pan\" para una panadería) o que solo describen el producto (\"Café Rico\"), ni un color por sí solo. Mientras más original, más fácil es protegerla. Si tu marca lleva colores o un tipo de letra especial, en la solicitud se indica si se reclaman.",
  source: "Ley de Propiedad Industrial (Decreto 57-2000), arts. 20 y 22.",
};

export const registroMarca: IntakeForm = {
  id: "registro-marca",
  title: "Datos para registrar tu marca",
  services: [
    "registro-de-marca",
    "registro-de-nombre-comercial",
    "registro-de-senal-o-expresion-de-publicidad",
    "marca-colectiva-de-certificacion-o-denominacion-de-origen",
    "busqueda-de-antecedentes-de-marca",
  ],
  summary: ["Qué tipo de signo quieres proteger", "El nombre y el logo", "Qué vendes o prestas con la marca (clase)", "Quién será el dueño"],
  prefill: {
    "registro-de-nombre-comercial": { marca: { tipo: "nombre_comercial" } },
    "registro-de-senal-o-expresion-de-publicidad": { marca: { tipo: "senal" } },
    "marca-colectiva-de-certificacion-o-denominacion-de-origen": { marca: { tipo: "colectiva" } },
    "busqueda-de-antecedentes-de-marca": { marca: { busqueda: "solo" } },
  },
  steps: [
    {
      key: "marca",
      title: "Tu marca",
      fields: [
        {
          kind: "choice",
          key: "tipo",
          label: "¿Qué quieres proteger?",
          required: true,
          unsure: true,
          options: [
            { value: "denominativa", label: "Marca denominativa", help: "Solo las palabras, sin dibujo ni tipo de letra." },
            { value: "mixta", label: "Marca mixta", help: "Palabras con logo, dibujo o tipografía especial." },
            { value: "senal", label: "Señal o expresión de publicidad", help: "Una frase o eslogan que acompaña a tu marca." },
            { value: "nombre_comercial", label: "Nombre comercial", help: "El nombre de tu negocio o establecimiento." },
            { value: "colectiva", label: "Marca colectiva, de certificación o denominación de origen" },
          ],
        },
        { kind: "text", key: "nombre", label: "La marca, el nombre o la frase, exactamente como se escribe", required: true },
        { kind: "file", key: "logo", label: "Logo o diseño", required: true, ...when("tipo", "mixta") },
        { kind: "choice", key: "colores", label: "¿Los colores son parte de la marca?", unsure: true, options: yesNo, ...when("tipo", "mixta") },
        { kind: "text", key: "colores_cuales", label: "¿Qué colores?", ...when("colores", "si") },
        AVISO_MARCAS,
        {
          kind: "choice",
          key: "busqueda",
          label: "¿Quieres que primero revisemos si ya existe algo parecido?",
          unsure: true,
          options: [
            { value: "si", label: "Sí, búsqueda y después registro" },
            { value: "no", label: "No, registrar directamente" },
            { value: "solo", label: "Solo la búsqueda por ahora" },
          ],
        },
      ],
    },
    {
      key: "productos",
      title: "Productos o servicios",
      fields: [
        { kind: "textarea", key: "que_vende", label: "¿Qué vendes o qué servicios prestas con esta marca?", required: true, help: "En tus palabras. Con eso el abogado define la clase de la clasificación de Niza." },
        { kind: "text", key: "clases", label: "Clase(s) de Niza, si ya las sabes", unsure: true },
        {
          kind: "info",
          key: "una_clase",
          title: "Una clase por solicitud",
          body: "La ley pide una solicitud por cada clase, así que cada clase extra es otro trámite y otro cobro.",
          source: "Ley de Propiedad Industrial, art. 22.",
        },
        { kind: "choice", key: "uso", label: "¿Ya usas la marca?", required: true, options: yesNo },
        { kind: "date", key: "uso_desde", label: "¿Desde cuándo?", ...when("uso", "si") },
      ],
    },
    {
      key: "titular",
      title: "El dueño",
      intro: "Quién será el titular de la marca.",
      fields: personaOSociedad("El dueño de la marca, ¿es una persona o una sociedad?"),
    },
  ],
};

export const marcaRegistrada: IntakeForm = {
  id: "marca-registrada",
  title: "Datos de tu marca registrada",
  services: [
    "renovacion-de-marca",
    "traspaso-o-licencia-de-uso-de-marca",
    "vigilancia-de-marca-monitoreo-anual",
    "oposicion-a-registro-de-marca-de-un-tercero",
  ],
  summary: ["Marca, número de registro y clase", "Título o certificado de registro", "Qué necesitas: renovar, traspasar, licenciar, vigilar u oponerte"],
  prefill: {
    "renovacion-de-marca": { tramite: { que: "renovacion" } },
    "traspaso-o-licencia-de-uso-de-marca": { tramite: { que: "traspaso" } },
    "vigilancia-de-marca-monitoreo-anual": { tramite: { que: "vigilancia" } },
    "oposicion-a-registro-de-marca-de-un-tercero": { tramite: { que: "oposicion" } },
  },
  steps: [
    {
      key: "marca",
      title: "Tu marca",
      fields: [
        { kind: "text", key: "nombre", label: "Nombre de la marca", required: true },
        { kind: "text", key: "registro", label: "Número de registro", unsure: true },
        { kind: "text", key: "clase", label: "Clase", unsure: true },
        { kind: "text", key: "titular", label: "Titular (persona o sociedad dueña)", required: true },
        { kind: "file", key: "titulo", label: "Título o certificado de registro", unsure: true },
      ],
    },
    {
      key: "tramite",
      title: "Qué necesitas",
      fields: [
        {
          kind: "choice",
          key: "que",
          label: "¿Qué necesitas?",
          required: true,
          options: [
            { value: "renovacion", label: "Renovarla", help: "El registro dura 10 años. Se renueva en el año anterior al vencimiento, con 6 meses de gracia y recargo." },
            { value: "traspaso", label: "Traspasarla o dar licencia de uso" },
            { value: "vigilancia", label: "Vigilar que nadie registre algo parecido" },
            { value: "oposicion", label: "Oponerme a la marca de otro" },
          ],
        },
        { kind: "date", key: "vence", label: "¿Cuándo vence?", unsure: true, ...when("que", "renovacion") },
        ...onlyIf("que", "traspaso", [
          {
            kind: "choice",
            key: "traspaso_tipo",
            label: "¿Traspaso o licencia?",
            required: true,
            options: [
              { value: "traspaso", label: "Traspaso (cambia el dueño)" },
              { value: "licencia", label: "Licencia (otro la usa, tú sigues siendo el dueño)" },
            ],
          },
          { kind: "text", key: "a_quien", label: "¿A quién? (persona o empresa)", required: true },
          { kind: "textarea", key: "condiciones", label: "Condiciones: precio o regalía, plazo, exclusividad, territorio", unsure: true },
        ]),
        { kind: "textarea", key: "vigilar", label: "¿Hay marcas parecidas que te preocupen?", ...when("que", "vigilancia") },
        ...onlyIf("que", "oposicion", [
          {
            kind: "info",
            key: "plazo_oposicion",
            title: "El plazo es corto",
            body: "Hay 2 meses desde la primera publicación del edicto para oponerse. Si ya pasó buena parte de ese plazo, pide que te llamemos.",
            source: "Ley de Propiedad Industrial, art. 27.",
          },
          { kind: "text", key: "marca_tercero", label: "Marca del tercero", required: true },
          { kind: "text", key: "expediente", label: "Número de solicitud o expediente", unsure: true },
          { kind: "date", key: "publicacion", label: "Fecha de la primera publicación del edicto", required: true, unsure: true },
          { kind: "textarea", key: "por_que", label: "¿Por qué te afecta?", required: true },
        ]),
        otrosDocumentos(),
      ],
    },
  ],
};

export const patentesAutor: IntakeForm = {
  id: "patentes-autor",
  title: "Datos de tu creación",
  services: ["patentes-y-disenos-industriales", "registro-de-derechos-de-autor-obras-y-software"],
  summary: ["Qué quieres proteger y su descripción", "Autores o inventores", "Quién será el dueño", "Si ya se publicó o divulgó"],
  prefill: {
    "patentes-y-disenos-industriales": { creacion: { tipo: "invencion" } },
    "registro-de-derechos-de-autor-obras-y-software": { creacion: { tipo: "obra" } },
  },
  steps: [
    {
      key: "creacion",
      title: "Tu creación",
      fields: [
        {
          kind: "choice",
          key: "tipo",
          label: "¿Qué quieres proteger?",
          required: true,
          unsure: true,
          options: [
            { value: "invencion", label: "Una invención (producto o proceso nuevo)" },
            { value: "diseno", label: "Un diseño industrial (la forma o apariencia de un producto)" },
            { value: "obra", label: "Una obra: texto, música, arte, fotografía" },
            { value: "software", label: "Un software o aplicación" },
          ],
        },
        { kind: "text", key: "titulo", label: "Título o nombre", required: true },
        { kind: "textarea", key: "descripcion", label: "Descríbela en pocas palabras", required: true },
        { kind: "choice", key: "publicada", label: "¿Ya se publicó, vendió o mostró al público?", required: true, unsure: true, options: yesNo },
        { kind: "date", key: "publicada_fecha", label: "¿Cuándo?", ...when("publicada", "si") },
        {
          kind: "group",
          key: "autores",
          label: "Autores o inventores",
          itemLabel: "Autor",
          min: 1,
          max: 10,
          fields: [
            { kind: "text", key: "nombre", label: "Nombre completo", required: true },
            { kind: "text", key: "nacionalidad", label: "Nacionalidad" },
          ],
        },
        { kind: "file", key: "archivo", label: "Planos, dibujos, muestra de la obra o del código", unsure: true },
      ],
    },
    { key: "titular", title: "El dueño", fields: personaOSociedad("El dueño de los derechos, ¿es una persona o una sociedad?") },
  ],
};

export const registrosForms = [inscripcionEmpresa, tramiteEmpresa, sucursalExtranjera, garantiaMobiliaria, registroMarca, marcaRegistrada, patentesAutor];

