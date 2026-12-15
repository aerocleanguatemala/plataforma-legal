import type { IntakeForm } from "../types";
import { accionistasAsamblea, empresaStep, miembrosConsejo, onlyIf, otrosDocumentos, personaOSociedad, when, yesNo } from "../blocks";

/**
 * Formularios del rubro corporativo (sociedades que ya existen).
 * Base: mensaje de Pablo del 10 dic 2026 y el doc de requisitos (Registro Mercantil, Código de Comercio,
 * Decreto 15-2026). Lo marcado "Validar" en el doc está pendiente de su revisión.
 */

const DECRETO_15_2026 =
  "La Ley Integral contra el Lavado de Dinero (Decreto 15-2026) rige desde el 17 de septiembre de 2026. Las sociedades deben inscribir a todos sus administradores y gerentes en el Registro Mercantil a más tardar en marzo de 2027.";

export const modificacionSociedad: IntakeForm = {
  id: "modificacion-sociedad",
  title: "Datos para modificar tu sociedad",
  services: [
    "cambio-de-domicilio-o-direccion",
    "cambio-de-denominacion-o-razon-social",
    "ampliacion-o-cambio-de-objeto-social",
    "modificacion-de-escritura-social-cambio-general",
    "aumento-de-capital",
    "aportacion-de-bienes-a-una-sociedad",
    "reduccion-de-capital",
    "fusion-escision-o-transformacion",
    "disolucion-y-liquidacion",
  ],
  summary: [
    "Datos de la sociedad, patente y escritura",
    "Quién lo pide y su nombramiento",
    "Qué quieres cambiar y los datos nuevos",
    "Si ya hay un acta de asamblea que lo aprueba",
  ],
  prefill: {
    "cambio-de-domicilio-o-direccion": { cambio: { que: ["direccion"] } },
    "cambio-de-denominacion-o-razon-social": { cambio: { que: ["denominacion"] } },
    "ampliacion-o-cambio-de-objeto-social": { cambio: { que: ["objeto"] } },
    "aumento-de-capital": { cambio: { que: ["capital"] } },
    "aportacion-de-bienes-a-una-sociedad": { cambio: { que: ["capital"] } },
    "reduccion-de-capital": { cambio: { que: ["capital"] } },
    "fusion-escision-o-transformacion": { cambio: { que: ["fusion"] } },
    "disolucion-y-liquidacion": { cambio: { que: ["disolucion"] } },
  },
  steps: [
    empresaStep(),
    {
      key: "cambio",
      title: "El cambio",
      intro: "Marca todo lo que quieres cambiar. Si no estás seguro, marca \"Otro\" y cuéntanos.",
      fields: [
        {
          kind: "choice",
          key: "que",
          label: "¿Qué quieres cambiar?",
          required: true,
          multiple: true,
          options: [
            { value: "direccion", label: "Dirección o domicilio", help: "Es el cambio más común." },
            { value: "denominacion", label: "Nombre de la sociedad" },
            { value: "objeto", label: "A qué se dedica (objeto)" },
            { value: "capital", label: "Capital (aumento o reducción)" },
            { value: "fusion", label: "Fusión, escisión o transformación" },
            { value: "disolucion", label: "Cerrar la sociedad (disolución y liquidación)" },
            { value: "otro", label: "Otro cambio" },
          ],
        },
        {
          kind: "info",
          key: "costos_direccion",
          title: "Costo oficial del cambio de dirección",
          body: "En el Registro Mercantil, cambiar la dirección de una sociedad es una modificación de la escritura (Q 530). En una empresa mercantil el cambio cuesta Q 280, con edicto y publicación incluidos. Montos por confirmar con la firma.",
          ...when("que", "direccion"),
        },
        ...onlyIf("que", "direccion", [
          { kind: "textarea", key: "direccion_actual", label: "Dirección actual", required: true },
          { kind: "textarea", key: "direccion_nueva", label: "Dirección nueva", required: true, placeholder: "Calle o avenida, número, zona, municipio y departamento" },
          { kind: "date", key: "direccion_desde", label: "¿Desde cuándo aplica?" },
          { kind: "file", key: "recibo", label: "Recibo de luz, agua o teléfono de la nueva dirección (menos de 3 meses)", unsure: true },
        ]),
        ...onlyIf("que", "denominacion", [
          { kind: "text", key: "denominacion_nueva", label: "Nombre nuevo de la sociedad", required: true },
          { kind: "text", key: "denominacion_alternas", label: "Otras dos opciones, por si la primera ya está tomada" },
        ]),
        ...onlyIf("que", "objeto", [
          { kind: "textarea", key: "objeto_nuevo", label: "¿A qué más se va a dedicar la sociedad?", required: true, help: "En tus palabras; el abogado redacta el texto legal." },
        ]),
        ...onlyIf("que", "capital", [
          {
            kind: "choice",
            key: "capital_tipo",
            label: "¿Aumentar o reducir?",
            required: true,
            options: [
              { value: "aumento", label: "Aumentar" },
              { value: "reduccion", label: "Reducir" },
            ],
          },
          { kind: "money", key: "capital_actual", label: "Capital autorizado actual (Q)", unsure: true },
          { kind: "money", key: "capital_nuevo", label: "Capital nuevo que quieres (Q)", required: true, unsure: true },
          { kind: "textarea", key: "capital_como", label: "¿Quién aporta o a quién se le devuelve, y cómo?", unsure: true },
        ]),
        ...onlyIf("que", "fusion", [
          {
            kind: "choice",
            key: "fusion_tipo",
            label: "¿Qué operación?",
            required: true,
            unsure: true,
            options: [
              { value: "fusion", label: "Unir dos o más sociedades (fusión)" },
              { value: "escision", label: "Dividir la sociedad (escisión)" },
              { value: "transformacion", label: "Cambiar el tipo de sociedad (transformación)" },
            ],
          },
          { kind: "textarea", key: "fusion_detalle", label: "¿Qué sociedades participan y qué buscan lograr?", required: true },
        ]),
        ...onlyIf("que", "disolucion", [
          { kind: "textarea", key: "disolucion_motivo", label: "¿Por qué quieren cerrar la sociedad?", required: true },
          {
            kind: "choice",
            key: "disolucion_pendientes",
            label: "¿La sociedad todavía tiene…?",
            multiple: true,
            options: [
              { value: "empleados", label: "Empleados" },
              { value: "deudas", label: "Deudas con proveedores o bancos" },
              { value: "sat", label: "Impuestos pendientes con la SAT" },
              { value: "bienes", label: "Bienes (inmuebles, vehículos, cuentas)" },
              { value: "nada", label: "Nada de eso" },
            ],
          },
          { kind: "text", key: "liquidador", label: "¿Quién sería el liquidador?", unsure: true },
        ]),
        ...onlyIf("que", "otro", [{ kind: "textarea", key: "otro_detalle", label: "Cuéntanos qué quieres cambiar", required: true }]),
        {
          kind: "choice",
          key: "acta",
          label: "¿La asamblea de accionistas ya aprobó el cambio?",
          required: true,
          unsure: true,
          options: [
            { value: "si", label: "Sí, ya hay acta" },
            { value: "no", label: "No, necesitamos que la preparen" },
          ],
        },
        { kind: "file", key: "acta_archivo", label: "Acta de asamblea", required: true, ...when("acta", "si") },
        accionistasAsamblea(when("acta", "no")),
        otrosDocumentos(),
      ],
    },
  ],
};

export const nombramientos: IntakeForm = {
  id: "nombramientos",
  title: "Datos para el nombramiento",
  services: ["nombramiento-o-remocion-de-representante-legal", "inscripcion-de-auxiliar-de-comercio-gerente-factor-agente"],
  summary: ["Datos de la sociedad y su patente", "Cargo, tipo de trámite y plazo", "Nombre y DPI de la persona nombrada", "Nombramiento anterior, si existe"],
  steps: [
    empresaStep(),
    {
      key: "nombramientos",
      title: "Nombramientos",
      intro: "Agrega cada cargo que se nombra, renueva o cambia.",
      fields: [
        { kind: "info", key: "ley", title: "Ojo: nueva obligación", body: DECRETO_15_2026 },
        {
          kind: "group",
          key: "cargos",
          label: "Cargos",
          itemLabel: "Cargo",
          min: 1,
          max: 10,
          fields: [
            {
              kind: "choice",
              key: "cargo",
              label: "Cargo",
              required: true,
              options: [
                { value: "administrador", label: "Administrador único", help: "Se nombra por un máximo de 3 años y se puede renovar." },
                { value: "presidente", label: "Presidente del consejo de administración" },
                { value: "gerente", label: "Gerente", help: "Puede ser por plazo indefinido. Puede haber varios, con funciones distintas." },
                { value: "otro", label: "Otro (factor, agente, representante…)" },
              ],
            },
            { kind: "text", key: "cargo_otro", label: "¿Cuál?", required: true, ...when("cargo", "otro") },
            {
              kind: "choice",
              key: "tramite",
              label: "¿Qué hay que hacer?",
              required: true,
              options: [
                { value: "nuevo", label: "Nombrar a alguien por primera vez" },
                { value: "renovacion", label: "Renovar a la misma persona" },
                { value: "sustitucion", label: "Cambiar a la persona (sale una y entra otra)" },
                { value: "remocion", label: "Solo quitar a alguien" },
              ],
            },
            ...onlyIf("tramite", ["nuevo", "renovacion", "sustitucion"], [
              { kind: "text", key: "nombre", label: "Nombre completo de quien se nombra", required: true },
              { kind: "file", key: "dpi", label: "Su DPI", required: true },
            ]),
            { kind: "text", key: "funciones", label: "Funciones del gerente", placeholder: "Ej.: gerente financiero", ...when("cargo", "gerente") },
            { kind: "text", key: "plazo", label: "¿Por cuánto tiempo?", unsure: true, placeholder: "Ej.: 3 años, indefinido" },
            { kind: "text", key: "sale", label: "Nombre de quien sale", required: true, ...when("tramite", ["sustitucion", "remocion"]) },
            { kind: "file", key: "anterior", label: "Nombramiento anterior (si existe)", help: "Nos ayuda a revisar fechas y facultades." },
          ],
        },
        {
          kind: "choice",
          key: "acta",
          label: "¿Ya hay acta de asamblea o del consejo que aprueba el nombramiento?",
          required: true,
          unsure: true,
          options: [
            { value: "si", label: "Sí" },
            { value: "no", label: "No, necesitamos que la preparen" },
          ],
        },
        { kind: "file", key: "acta_archivo", label: "Acta", required: true, ...when("acta", "si") },
        {
          kind: "choice",
          key: "acta_organo",
          label: "¿Quién debe aprobar el nombramiento?",
          required: true,
          unsure: true,
          ...when("acta", "no"),
          options: [
            { value: "asamblea", label: "La asamblea de accionistas" },
            { value: "consejo", label: "El consejo de administración" },
          ],
        },
        accionistasAsamblea(when("acta_organo", "asamblea")),
        miembrosConsejo(when("acta_organo", "consejo")),
      ],
    },
  ],
};

export const actualizacionAccionistas: IntakeForm = {
  id: "actualizacion-accionistas",
  title: "Datos para actualizar el registro de accionistas",
  services: ["actualizacion-de-datos-de-accionistas"],
  summary: [
    "Datos de la sociedad",
    "Cada accionista: identificación, nacionalidad, acciones, dirección física y correo",
    "Dueños de los accionistas que son sociedades (beneficiario final)",
    "Libro de registro de accionistas",
  ],
  steps: [
    empresaStep(),
    {
      key: "accionistas",
      title: "Accionistas",
      intro: "Agrega a cada accionista actual.",
      fields: [
        {
          kind: "info",
          key: "ley",
          title: "Por qué te lo pedimos",
          body: "Por el Decreto 15-2026, las sociedades por acciones deben avisar al Registro Mercantil de todo cambio de accionistas dentro de los 10 días hábiles siguientes, y poner al día su registro de acciones (con dirección física y correo de cada accionista) a más tardar en septiembre de 2027.",
        },
        {
          kind: "group",
          key: "lista",
          label: "Accionistas",
          itemLabel: "Accionista",
          min: 1,
          max: 30,
          fields: [
            ...personaOSociedad("¿Es una persona o una sociedad?"),
            { kind: "text", key: "nacionalidad", label: "Nacionalidad", required: true },
            { kind: "number", key: "acciones", label: "Número de acciones", min: 0, required: true, unsure: true },
            { kind: "number", key: "porcentaje", label: "Porcentaje", suffix: "%", min: 0, max: 100, unsure: true },
            { kind: "textarea", key: "direccion", label: "Dirección física", required: true },
            { kind: "email", key: "correo", label: "Correo electrónico", required: true },
            {
              kind: "textarea",
              key: "duenos",
              label: "¿Quiénes son los dueños de esta sociedad?",
              help: "Para llegar a la persona que al final la controla.",
              unsure: true,
              ...when("tipo", "sociedad"),
            },
          ],
        },
      ],
    },
    {
      key: "control",
      title: "Control y libro",
      fields: [
        {
          kind: "info",
          key: "beneficiario",
          title: "¿Qué es el beneficiario final?",
          body: "Es la persona que, directa o indirectamente, es dueña del 15 % o más de la sociedad, o que la controla aunque no aparezca como accionista.",
        },
        { kind: "textarea", key: "beneficiarios", label: "¿Quiénes son los beneficiarios finales?", required: true, unsure: true },
        { kind: "file", key: "libro", label: "Libro de registro de accionistas (fotos o PDF de las hojas vigentes)", unsure: true },
        { kind: "choice", key: "cambios", label: "¿Hubo cambios de accionistas en el último año?", required: true, unsure: true, options: yesNo },
        { kind: "textarea", key: "cambios_detalle", label: "¿Qué cambios?", required: true, ...when("cambios", "si") },
      ],
    },
  ],
};

export const transmisionAcciones: IntakeForm = {
  id: "transmision-acciones",
  title: "Datos para la transmisión de acciones",
  services: ["transmision-de-acciones"],
  summary: ["Datos de la sociedad", "Quién transmite y quién recibe", "Número de acciones, precio y forma de pago", "Títulos de las acciones"],
  steps: [
    empresaStep(),
    {
      key: "operacion",
      title: "La operación",
      fields: [
        { kind: "text", key: "cedente", label: "¿Quién transmite las acciones? (nombre)", required: true },
        { kind: "info", key: "recibe", title: "¿Quién las recibe?" },
        ...personaOSociedad("Quien recibe, ¿es una persona o una sociedad?"),
        { kind: "number", key: "acciones", label: "Número de acciones", min: 1, required: true },
        {
          kind: "choice",
          key: "forma",
          label: "¿Cómo se transmiten?",
          required: true,
          unsure: true,
          options: [
            { value: "venta", label: "Venta" },
            { value: "donacion", label: "Donación" },
            { value: "otra", label: "Otra" },
          ],
        },
        { kind: "money", key: "precio", label: "Precio (Q)", ...when("forma", "venta") },
        { kind: "textarea", key: "pago", label: "Forma de pago", ...when("forma", "venta") },
        { kind: "file", key: "titulos", label: "Títulos de las acciones (fotos o PDF)", unsure: true },
        {
          kind: "choice",
          key: "preferencia",
          label: "¿Los estatutos dan preferencia a los otros socios para comprar?",
          unsure: true,
          options: yesNo,
        },
        otrosDocumentos(),
      ],
    },
  ],
};

export const actas: IntakeForm = {
  id: "actas",
  title: "Datos para el acta",
  services: [
    "acta-de-asamblea-de-accionistas",
    "resoluciones-del-organo-de-administracion",
    "mantenimiento-corporativo-anual-asamblea-anual-actas-nombramientos",
  ],
  summary: [
    "Datos de la sociedad y quién lo pide",
    "Accionistas con sus acciones, o miembros del consejo",
    "Qué se quiere resolver y en qué términos",
    "Si se nombra o remueve a alguien: quién sale y quién entra",
    "Libro de actas o última acta, y documentos de lo que se aprueba",
  ],
  prefill: {
    "acta-de-asamblea-de-accionistas": { reunion: { organo: "asamblea" } },
    "resoluciones-del-organo-de-administracion": { reunion: { organo: "administracion" } },
    "mantenimiento-corporativo-anual-asamblea-anual-actas-nombramientos": {
      reunion: { organo: "asamblea", tipo: "ordinaria" },
      puntos: { temas: ["estados", "utilidades", "nombramientos"] },
    },
  },
  steps: [
    empresaStep(),
    {
      key: "reunion",
      title: "Quiénes participan",
      fields: [
        {
          kind: "choice",
          key: "organo",
          label: "¿Quién toma la decisión?",
          required: true,
          unsure: true,
          options: [
            { value: "asamblea", label: "La asamblea de accionistas" },
            { value: "administracion", label: "El consejo de administración o el administrador único" },
          ],
        },
        {
          kind: "choice",
          key: "tipo",
          label: "¿Qué tipo de asamblea?",
          required: true,
          unsure: true,
          ...when("organo", "asamblea"),
          options: [
            { value: "ordinaria", label: "Ordinaria", help: "La anual: estados financieros, utilidades, nombramientos." },
            { value: "extraordinaria", label: "Extraordinaria", help: "Cambios a la escritura, capital, fusión, cierre." },
            { value: "totalitaria", label: "Totalitaria", help: "Todos los accionistas presentes, sin convocatoria." },
          ],
        },
        accionistasAsamblea(when("organo", "asamblea")),
        { kind: "file", key: "registro_accionistas", label: "Registro de accionistas (fotos o PDF)", unsure: true, ...when("organo", "asamblea") },
        {
          kind: "choice",
          key: "admin_forma",
          label: "¿Cómo se administra la sociedad?",
          required: true,
          ...when("organo", "administracion"),
          options: [
            { value: "consejo", label: "Consejo de administración" },
            { value: "unico", label: "Administrador único" },
          ],
        },
        miembrosConsejo(when("admin_forma", "consejo")),
        { kind: "text", key: "administrador", label: "Nombre del administrador único", required: true, ...when("admin_forma", "unico") },
        { kind: "date", key: "fecha", label: "Fecha de la reunión (o en que se quiere hacer)", unsure: true },
        { kind: "file", key: "acta_anterior", label: "Libro de actas o la última acta (para seguir la numeración)", unsure: true },
      ],
    },
    {
      key: "puntos",
      title: "Qué se va a resolver",
      fields: [
        {
          kind: "choice",
          key: "temas",
          label: "¿Qué se va a aprobar?",
          required: true,
          multiple: true,
          options: [
            { value: "estados", label: "Estados financieros del año" },
            { value: "utilidades", label: "Distribución de utilidades o dividendos" },
            { value: "nombramientos", label: "Nombrar, renovar o remover a un administrador, gerente o representante" },
            { value: "capital", label: "Aumento o reducción de capital" },
            { value: "contratos", label: "Autorizar un contrato, préstamo o garantía" },
            { value: "otro", label: "Otro" },
          ],
        },
        { kind: "file", key: "estados_archivo", label: "Estados financieros", unsure: true, ...when("temas", "estados") },
        { kind: "money", key: "utilidades_monto", label: "Monto a distribuir (Q)", unsure: true, ...when("temas", "utilidades") },
        {
          kind: "group",
          key: "cambios",
          label: "Nombramientos o remociones",
          itemLabel: "Cargo",
          min: 1,
          max: 10,
          ...when("temas", "nombramientos"),
          fields: [
            { kind: "text", key: "cargo", label: "Cargo", required: true, placeholder: "Ej.: administrador único, gerente general" },
            {
              kind: "choice",
              key: "accion",
              label: "¿Qué se hace?",
              required: true,
              options: [
                { value: "nombrar", label: "Nombrar" },
                { value: "renovar", label: "Renovar" },
                { value: "remover", label: "Remover" },
                { value: "sustituir", label: "Remover y nombrar a otra persona" },
              ],
            },
            { kind: "text", key: "actual", label: "Quién ocupa el cargo ahora", required: true, ...when("accion", ["renovar", "remover", "sustituir"]) },
            { kind: "text", key: "nuevo", label: "Quién lo va a ocupar", required: true, ...when("accion", ["nombrar", "sustituir"]) },
            { kind: "file", key: "nuevo_dpi", label: "DPI de quien lo va a ocupar", required: true, unsure: true, ...when("accion", ["nombrar", "sustituir"]) },
            { kind: "file", key: "nombramiento_actual", label: "Nombramiento vigente", unsure: true, ...when("accion", ["renovar", "remover", "sustituir"]) },
            { kind: "text", key: "plazo", label: "Plazo", unsure: true, placeholder: "Ej.: 3 años, indefinido" },
          ],
        },
        { kind: "textarea", key: "capital_detalle", label: "Capital: monto actual, nuevo y quién aporta", required: true, unsure: true, ...when("temas", "capital") },
        { kind: "textarea", key: "contrato_detalle", label: "¿Qué contrato, préstamo o garantía? Partes, monto y plazo", required: true, ...when("temas", "contratos") },
        { kind: "textarea", key: "detalle", label: "Cuéntanos en qué términos se quiere acordar", required: true, help: "Montos, nombres, plazos: lo que se va a decidir." },
        {
          kind: "choice",
          key: "certificacion",
          label: "¿Necesitas también una certificación del acta?",
          unsure: true,
          options: [
            { value: "no", label: "No" },
            { value: "completa", label: "Sí, de toda el acta" },
            { value: "punto", label: "Sí, solo de un punto" },
          ],
        },
        { kind: "text", key: "certificacion_para", label: "¿Para qué la vas a usar?", placeholder: "Ej.: banco, Registro Mercantil, juzgado", ...when("certificacion", ["completa", "punto"]) },
        otrosDocumentos(),
      ],
    },
  ],
};

export const certificacionPuntoActa: IntakeForm = {
  id: "certificacion-punto-acta",
  title: "Datos para certificar el punto de acta",
  services: ["certificacion-de-punto-de-acta"],
  summary: ["Datos de la sociedad", "El acta: número, fecha y órgano", "Qué punto se certifica y para qué", "El acta completa (foto o PDF)"],
  steps: [
    empresaStep(),
    {
      key: "acta",
      title: "El acta",
      fields: [
        {
          kind: "choice",
          key: "organo",
          label: "¿De qué órgano es el acta?",
          required: true,
          options: [
            { value: "asamblea", label: "Asamblea de accionistas" },
            { value: "consejo", label: "Consejo de administración" },
            { value: "otro", label: "Otro" },
          ],
        },
        { kind: "text", key: "numero", label: "Número del acta", required: true, unsure: true },
        { kind: "date", key: "fecha", label: "Fecha del acta", required: true, unsure: true },
        { kind: "file", key: "acta", label: "El acta completa (fotos o PDF de las hojas del libro)", required: true },
        { kind: "textarea", key: "punto", label: "¿Qué punto se certifica?", required: true, placeholder: "Ej.: punto tercero, autorización para abrir una cuenta en el banco" },
        { kind: "text", key: "para", label: "¿Para qué la vas a usar?", required: true, placeholder: "Ej.: banco, Registro Mercantil, juzgado" },
        { kind: "number", key: "copias", label: "¿Cuántas certificaciones necesitas?", min: 1, max: 20 },
      ],
    },
  ],
};

export const libros: IntakeForm = {
  id: "libros",
  title: "Datos para tus libros",
  services: ["autorizacion-y-registro-de-libros-corporativos", "reposicion-de-libros-extraviados"],
  summary: ["Datos de la sociedad", "Qué libros y por qué", "Denuncia o acta si se perdieron", "Última acta o asiento que recuerdas", "Datos del contador"],
  prefill: { "reposicion-de-libros-extraviados": { libros: { motivo: "extravio" } } },
  steps: [
    empresaStep(),
    {
      key: "libros",
      title: "Los libros",
      fields: [
        {
          kind: "choice",
          key: "cuales",
          label: "¿Qué libros?",
          required: true,
          multiple: true,
          options: [
            { value: "asamblea", label: "Actas de asamblea de accionistas" },
            { value: "consejo", label: "Actas del consejo de administración" },
            { value: "accionistas", label: "Registro de accionistas" },
            { value: "contables", label: "Libros contables" },
            { value: "hojas", label: "Hojas o stickers de habilitación" },
          ],
        },
        {
          kind: "choice",
          key: "motivo",
          label: "¿Por qué?",
          required: true,
          options: [
            { value: "primera", label: "Son los primeros" },
            { value: "llenos", label: "Se llenaron y necesitamos nuevos" },
            { value: "extravio", label: "Se perdieron" },
            { value: "robo", label: "Los robaron" },
            { value: "deterioro", label: "Se dañaron" },
          ],
        },
        ...onlyIf("motivo", ["extravio", "robo", "deterioro"], [
          { kind: "textarea", key: "que_paso", label: "¿Qué pasó y cuándo?", required: true },
          { kind: "file", key: "denuncia", label: "Denuncia o acta de lo ocurrido", unsure: true },
          { kind: "textarea", key: "ultimo", label: "Última acta o asiento que recuerdas, con su fecha aproximada", unsure: true },
        ]),
        { kind: "number", key: "hojas_num", label: "¿Cuántas hojas necesitas?", min: 1, unsure: true, help: "El Registro Mercantil cobra Q 0.20 por hoja al autorizar libros de la sociedad." },
        { kind: "text", key: "contador", label: "Nombre y teléfono del contador", ...when("cuales", "contables") },
      ],
    },
  ],
};

export const tramiteRegistral: IntakeForm = {
  id: "tramite-registral",
  title: "Datos para el trámite",
  services: [
    "certificaciones-y-constancias-registrales",
    "consulta-y-reserva-de-nombre-de-empresa-o-sociedad",
    "gestion-de-tramites-ante-registros",
    "obligaciones-anuales-ante-el-registro-mercantil",
    "emision-de-titulos-de-acciones",
    "modificacion-o-traspaso-de-empresa-mercantil",
    "habilitacion-de-libros-contables-en-la-sat",
    "desmembracion-o-unificacion-de-finca",
  ],
  summary: ["Qué necesitas y ante qué registro", "Nombre y registro de la sociedad o empresa", "Para qué lo vas a usar", "Nombres propuestos, si es una reserva"],
  prefill: {
    "consulta-y-reserva-de-nombre-de-empresa-o-sociedad": { tramite: { que: "reserva" } },
    "certificaciones-y-constancias-registrales": { tramite: { que: "certificacion" } },
    "obligaciones-anuales-ante-el-registro-mercantil": { tramite: { que: "otro", registro: "mercantil" } },
    "emision-de-titulos-de-acciones": { tramite: { que: "otro", registro: "mercantil" } },
    "modificacion-o-traspaso-de-empresa-mercantil": { tramite: { que: "otro", registro: "mercantil" } },
    "habilitacion-de-libros-contables-en-la-sat": { tramite: { que: "otro", registro: "sat" } },
    "desmembracion-o-unificacion-de-finca": { tramite: { que: "otro", registro: "propiedad" } },
  },
  steps: [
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
            { value: "certificacion", label: "Una certificación o constancia" },
            { value: "reserva", label: "Revisar y reservar un nombre" },
            { value: "otro", label: "Otro trámite" },
          ],
        },
        {
          kind: "choice",
          key: "registro",
          label: "¿Ante qué registro o entidad?",
          required: true,
          unsure: true,
          options: [
            { value: "mercantil", label: "Registro Mercantil" },
            { value: "propiedad", label: "Registro General de la Propiedad" },
            { value: "intelectual", label: "Registro de la Propiedad Intelectual" },
            { value: "sat", label: "SAT" },
            { value: "otro", label: "Otro" },
          ],
        },
        ...onlyIf("que", "reserva", [
          {
            kind: "info",
            key: "reserva_incluida",
            title: "¿Vas a constituir una sociedad?",
            body: "Si constituyes tu sociedad con nosotros, la consulta y reserva del nombre ya va incluida en el precio. Este servicio es para quien solo quiere revisar o apartar un nombre.",
          },
          { kind: "text", key: "nombres", label: "Nombres que quieres revisar (hasta 3)", required: true },
          {
            kind: "choice",
            key: "para",
            label: "¿Para qué es el nombre?",
            required: true,
            options: [
              { value: "sociedad", label: "Una sociedad" },
              { value: "empresa", label: "Una empresa o nombre comercial" },
            ],
          },
        ]),
        ...onlyIf("que", ["certificacion", "otro"], [
          { kind: "text", key: "nombre", label: "Nombre de la sociedad, empresa, inmueble o marca", required: true },
          { kind: "text", key: "registro_num", label: "Número de registro, finca o expediente", unsure: true },
          { kind: "textarea", key: "detalle", label: "¿Qué necesitas exactamente y para qué lo vas a usar?", required: true, help: "Ej.: certificación de la patente para abrir una cuenta en el banco." },
        ]),
        // Documentos de quien pide el trámite. BORRADOR por validar con la firma (pedido de Pablo, 14 dic 2026).
        { kind: "text", key: "solicitante", label: "Tu nombre completo", required: true },
        { kind: "file", key: "solicitante_dpi", label: "Tu DPI", required: true, unsure: true },
        ...onlyIf("registro", ["mercantil", "sat"], [
          { kind: "file", key: "patente", label: "Patente de comercio de la empresa o sociedad", unsure: true },
          { kind: "file", key: "nombramiento", label: "Nombramiento del representante legal (inscrito)", unsure: true },
        ]),
        ...onlyIf("registro", "propiedad", [
          { kind: "text", key: "finca", label: "Finca, folio y libro", required: true, unsure: true },
          { kind: "file", key: "escritura", label: "Escritura o certificación registral del inmueble", unsure: true },
          { kind: "file", key: "plano", label: "Plano de la finca (si es desmembración o unificación)", unsure: true },
        ]),
        otrosDocumentos(),
      ],
    },
  ],
};

export const corporativoForms = [modificacionSociedad, nombramientos, actualizacionAccionistas, transmisionAcciones, actas, certificacionPuntoActa, libros, tramiteRegistral];
