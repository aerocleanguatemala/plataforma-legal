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
          {
            kind: "info",
            key: "capital_escritura",
            title: "Es una modificación de la escritura social",
            body: "Aumentar o reducir el capital cambia la escritura social: lo aprueba la asamblea extraordinaria (art. 135 del Código de Comercio), se hace escritura pública y se inscribe en el Registro Mercantil (art. 16).",
          },
          {
            kind: "choice",
            key: "capital_forma",
            label: "Si es un aumento, ¿cómo se va a pagar?",
            required: true,
            unsure: true,
            options: [
              { value: "dineraria", label: "Con dinero (aportación dineraria)" },
              { value: "no_dineraria", label: "Con bienes (aportación no dineraria)", help: "Por ejemplo un inmueble, un vehículo o maquinaria." },
              { value: "ambas", label: "Con dinero y con bienes" },
              { value: "utilidades", label: "Capitalizando utilidades o reservas" },
            ],
          },
        ]),
        {
          kind: "textarea",
          key: "capital_bienes",
          label: "¿Qué bienes se aportan, quién los aporta y cuánto valen?",
          required: true,
          unsure: true,
          help: "Si es un inmueble, danos finca, folio y libro. Los gastos de inscripción en el Registro General de la Propiedad no están incluidos.",
          ...when("capital_forma", ["no_dineraria", "ambas"]),
        },
        { kind: "file", key: "capital_bienes_doc", label: "Documentos de los bienes (escritura, certificación, tarjeta de circulación, factura)", unsure: true, ...when("capital_forma", ["no_dineraria", "ambas"]) },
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
  summary: [
    "Datos de la sociedad, su patente y la escritura constitutiva (para ver las facultades del cargo)",
    "Qué cargo se nombra: administrador único, gerente general u otro gerente, factor o agente",
    "Nombre, DPI y NIT de la persona nombrada",
    "Si es una remoción: el nombramiento anterior escaneado y quién lo sustituye",
    "El acta que aprueba el nombramiento, o la preparamos",
  ],
  prefill: { "inscripcion-de-auxiliar-de-comercio-gerente-factor-agente": { nombramientos: { auxiliar: "si" } } },
  steps: [
    empresaStep(),
    {
      key: "nombramientos",
      title: "Nombramientos",
      intro: "Agrega cada cargo que se nombra, renueva, cambia o quita. BORRADOR por validar con la firma (pedido de Pablo, 17 dic 2026).",
      fields: [
        { kind: "info", key: "ley", title: "Ojo: nueva obligación", body: DECRETO_15_2026 },
        { kind: "choice", key: "auxiliar", label: "¿Es un auxiliar de comercio (gerente, factor o agente)?", options: yesNo },
        {
          kind: "file",
          key: "escritura",
          label: "Escritura constitutiva y sus modificaciones",
          required: true,
          unsure: true,
          help: "La revisamos para ver qué facultades puede tener el cargo y quién debe nombrarlo.",
        },
        {
          kind: "info",
          key: "sat",
          title: "Antes de inscribir: datos al día en la SAT",
          body: "Quien sea nombrado representante legal debe tener su NIT activo y sus datos actualizados en el RTU y en su agencia virtual de la SAT. Si no, el Registro Mercantil no puede completar la inscripción.",
        },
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
              label: "¿Qué nombramiento buscan?",
              required: true,
              unsure: true,
              options: [
                { value: "administrador", label: "Administrador único", help: "Administra y representa a la sociedad. Se nombra por un máximo de 3 años y se puede reelegir (art. 162 del Código de Comercio)." },
                { value: "presidente", label: "Presidente o miembro del consejo de administración" },
                { value: "gerente_general", label: "Gerente general", help: "Dirige la operación diaria con las facultades que le den la escritura o el órgano de administración." },
                { value: "gerente", label: "Otro gerente (financiero, de operaciones, de ventas…)" },
                { value: "factor", label: "Factor", help: "Dirige una empresa o un establecimiento por cuenta del dueño." },
                { value: "agente", label: "Agente" },
                { value: "otro", label: "Otro" },
              ],
            },
            { kind: "text", key: "cargo_otro", label: "¿Cuál?", required: true, ...when("cargo", ["gerente", "otro"]) },
            {
              kind: "choice",
              key: "tramite",
              label: "¿Qué hay que hacer?",
              required: true,
              options: [
                { value: "nuevo", label: "Nombrar a alguien por primera vez" },
                { value: "renovacion", label: "Renovar a la misma persona" },
                { value: "sustitucion", label: "Cambiar a la persona (sale una y entra otra)" },
                { value: "remocion", label: "Quitar a alguien (remoción)" },
              ],
            },
            ...onlyIf("tramite", ["nuevo", "renovacion", "sustitucion"], [
              { kind: "text", key: "nombre", label: "Nombre completo de quien se nombra", required: true },
              { kind: "file", key: "dpi", label: "Su DPI (ambos lados)", required: true },
              { kind: "text", key: "nit", label: "Su NIT", required: true, unsure: true },
              { kind: "text", key: "facultades", label: "Facultades o funciones", unsure: true, placeholder: "Ej.: representación legal, firmar contratos hasta Q 100,000" },
              { kind: "text", key: "plazo", label: "¿Por cuánto tiempo?", unsure: true, placeholder: "Ej.: 3 años, indefinido" },
            ]),
            ...onlyIf("tramite", ["sustitucion", "remocion"], [
              { kind: "text", key: "sale", label: "Nombre de quien sale", required: true },
              { kind: "file", key: "anterior", label: "Nombramiento anterior escaneado (para cancelarlo)", required: true, unsure: true },
            ]),
            {
              kind: "info",
              key: "acefala",
              title: "La sociedad no puede quedar sin administración",
              body: "Si se quita al administrador único o al representante legal, hay que nombrar a otra persona en el mismo acto. Mientras no haya sucesor, quien estaba sigue en el cargo (art. 162 del Código de Comercio).",
              ...when("tramite", "remocion"),
            },
            { kind: "text", key: "sustituto", label: "¿Quién lo sustituye? (nombre completo)", required: true, unsure: true, ...when("tramite", "remocion") },
            { kind: "file", key: "sustituto_dpi", label: "DPI de quien lo sustituye", unsure: true, ...when("tramite", "remocion") },
          ],
        },
        {
          kind: "choice",
          key: "acta",
          label: "¿Ya hay acta de asamblea o del órgano de administración que aprueba el nombramiento?",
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
  summary: [
    "Datos de la sociedad y su escritura",
    "Títulos de las acciones y libro de registro de acciones",
    "Quién transmite y quién recibe, con su DPI",
    "Número de acciones, precio, forma de pago y demás condiciones",
    "Acta de asamblea con la renuncia al derecho de preferencia (tanteo) o la autorización, si aplica",
  ],
  steps: [
    empresaStep(),
    {
      key: "acciones",
      title: "Las acciones",
      intro: "BORRADOR por validar con la firma (pedido de Pablo, 17 dic 2026).",
      fields: [
        { kind: "file", key: "titulos", label: "Títulos de las acciones que se transmiten (fotos o PDF)", required: true, unsure: true },
        { kind: "file", key: "libro", label: "Libro de registro de acciones (hojas vigentes)", required: true, unsure: true, help: "La transmisión se anota en este libro (art. 128 del Código de Comercio)." },
        { kind: "number", key: "acciones", label: "Número de acciones que se transmiten", min: 1, required: true },
        { kind: "text", key: "numeros", label: "Números de los títulos", unsure: true, placeholder: "Ej.: títulos 1 al 50" },
        {
          kind: "info",
          key: "tanteo",
          title: "Derecho de preferencia (tanteo) y autorización",
          body: "Si la escritura social da preferencia a los demás accionistas para comprar, o pide que la administración autorice la venta (art. 117 del Código de Comercio), hace falta un acta de asamblea donde renuncian a ese derecho o se aprueba la transmisión. Si no la tienen, la preparamos.",
        },
        {
          kind: "choice",
          key: "acta",
          label: "¿Ya hay acta con la renuncia o la autorización?",
          required: true,
          unsure: true,
          options: [
            { value: "si", label: "Sí, ya la tenemos" },
            { value: "no", label: "No, necesitamos que la preparen" },
            { value: "no_aplica", label: "La escritura no pide nada de eso" },
          ],
        },
        { kind: "file", key: "acta_archivo", label: "Acta de asamblea", required: true, ...when("acta", "si") },
      ],
    },
    {
      key: "operacion",
      title: "Las partes y las condiciones",
      fields: [
        { kind: "text", key: "cedente", label: "¿Quién transmite las acciones? (nombre)", required: true },
        { kind: "file", key: "cedente_dpi", label: "DPI de quien transmite (o de su representante)", required: true, unsure: true },
        { kind: "info", key: "recibe", title: "¿Quién las recibe?" },
        ...personaOSociedad("Quien recibe, ¿es una persona o una sociedad?"),
        {
          kind: "choice",
          key: "forma",
          label: "¿Cómo se transmiten?",
          required: true,
          unsure: true,
          options: [
            { value: "venta", label: "Venta" },
            { value: "donacion", label: "Donación" },
            { value: "aporte", label: "Aporte a otra sociedad" },
            { value: "otra", label: "Otra" },
          ],
        },
        { kind: "money", key: "precio", label: "Precio (Q)", required: true, unsure: true, ...when("forma", "venta") },
        { kind: "textarea", key: "pago", label: "Forma, tiempo y lugar de pago", required: true, unsure: true, placeholder: "Ej.: 50 % al firmar y 50 % en 30 días, por transferencia", ...when("forma", "venta") },
        { kind: "date", key: "fecha", label: "¿Cuándo se entregan las acciones?", unsure: true },
        { kind: "textarea", key: "condiciones", label: "Otras condiciones", unsure: true, placeholder: "Ej.: garantías del vendedor, no competencia, quién paga impuestos" },
        otrosDocumentos(),
      ],
    },
  ],
};

export const emisionTitulos: IntakeForm = {
  id: "emision-titulos",
  title: "Datos para emitir los títulos de acciones",
  services: ["emision-de-titulos-de-acciones"],
  summary: [
    "Datos de la sociedad y su escritura",
    "Capital, número de acciones, valor y clase",
    "A nombre de quién se emite cada título",
    "El acta de asamblea que respalda la emisión (o la preparamos)",
    "Libro de registro de acciones",
  ],
  steps: [
    empresaStep(),
    {
      key: "emision",
      title: "La emisión",
      intro: "BORRADOR por validar con la firma (pedido de Pablo, 17 dic 2026).",
      fields: [
        {
          kind: "info",
          key: "requisitos",
          title: "Lo que debe decir cada título",
          body: "Nombre, domicilio y duración de la sociedad; datos de la escritura y de su inscripción; nombre del accionista; capital y número de acciones; valor nominal y clase; y la firma de los administradores (art. 107 del Código de Comercio). Los títulos definitivos solo se emiten por acciones totalmente pagadas (art. 102).",
        },
        { kind: "file", key: "escritura", label: "Escritura constitutiva y sus modificaciones", required: true, unsure: true },
        { kind: "money", key: "capital_pagado", label: "Capital pagado (Q)", required: true, unsure: true },
        { kind: "number", key: "num_acciones", label: "Número total de acciones", min: 1, required: true, unsure: true },
        { kind: "money", key: "valor", label: "Valor de cada acción (Q)", required: true, unsure: true },
        { kind: "text", key: "clase", label: "Clase de acciones", unsure: true, placeholder: "Ej.: comunes, nominativas" },
        {
          kind: "group",
          key: "titulares",
          label: "Accionistas",
          itemLabel: "Accionista",
          min: 1,
          max: 30,
          fields: [
            { kind: "text", key: "nombre", label: "Nombre (persona o sociedad)", required: true },
            { kind: "number", key: "acciones", label: "Acciones", min: 1, required: true },
            { kind: "file", key: "dpi", label: "DPI o nombramiento del representante", unsure: true },
          ],
        },
        {
          kind: "choice",
          key: "acta",
          label: "¿Hay acta de asamblea que respalde la emisión?",
          required: true,
          unsure: true,
          options: [
            { value: "si", label: "Sí" },
            { value: "no", label: "No, hay que hacerla" },
          ],
        },
        { kind: "file", key: "acta_archivo", label: "Acta de asamblea", required: true, ...when("acta", "si") },
        { kind: "file", key: "libro", label: "Libro de registro de acciones", unsure: true },
      ],
    },
  ],
};

/* ---------------- Asambleas y resoluciones del órgano de administración ---------------- */

const formaActa = (quien: string) => [
  {
    kind: "info" as const,
    key: "forma_ayuda",
    title: "¿En libro o ante notario?",
    body: `En libro: el acta se escribe en el libro de actas autorizado y la firman ${quien}. Es lo usual. Ante notario: un notario la levanta y da fe de lo que se decidió; se usa cuando no se puede escribir en el libro (art. 153 del Código de Comercio) o cuando se quiere más respaldo, por ejemplo para un trámite en un registro o un banco.`,
  },
  {
    kind: "choice" as const,
    key: "forma",
    label: "¿Cómo la necesitan?",
    required: true,
    unsure: true,
    options: [
      { value: "libro", label: "Solo en el libro de actas (o el documento listo para firmar)" },
      { value: "notario", label: "Ante notario (acta notarial)" },
    ],
  },
];

const lugarFecha = [
  { kind: "date" as const, key: "fecha", label: "Fecha de la reunión", required: true, unsure: true },
  { kind: "text" as const, key: "hora", label: "Hora", unsure: true, placeholder: "Ej.: 10:00" },
  { kind: "textarea" as const, key: "lugar", label: "Lugar", required: true, unsure: true, help: "Normalmente en la sede de la sociedad, salvo que la escritura permita otro lugar (art. 143 del Código de Comercio)." },
];

export const asamblea: IntakeForm = {
  id: "asamblea",
  title: "Datos para el acta de asamblea",
  services: ["acta-de-asamblea-de-accionistas", "mantenimiento-corporativo-anual-asamblea-anual-actas-nombramientos"],
  summary: [
    "Datos de la sociedad",
    "Quiénes son los accionistas, con los títulos y el libro de registro de acciones que lo respaldan",
    "Tipo de asamblea (anual, ordinaria o extraordinaria) y los puntos de la agenda",
    "Dónde y cuándo se celebra",
    "Si el acta va solo en el libro o ante notario",
  ],
  prefill: {
    "mantenimiento-corporativo-anual-asamblea-anual-actas-nombramientos": { reunion: { tipo: "ordinaria", temas: ["balance", "nombramientos", "utilidades"] } },
  },
  steps: [
    empresaStep(),
    {
      key: "accionistas",
      title: "Los accionistas",
      intro: "Necesitamos el respaldo de quiénes son los accionistas. BORRADOR por validar con la firma (pedido de Pablo, 17 dic 2026).",
      fields: [
        { kind: "file", key: "libro", label: "Libro de registro de acciones (hojas vigentes)", required: true, unsure: true },
        { kind: "file", key: "titulos", label: "Títulos de las acciones (fotos o PDF)", required: true, unsure: true },
        {
          kind: "group",
          key: "lista",
          label: "Accionistas",
          itemLabel: "Accionista",
          min: 1,
          max: 30,
          fields: [
            { kind: "text", key: "nombre", label: "Nombre (persona o sociedad)", required: true },
            { kind: "number", key: "acciones", label: "Número de acciones", min: 0, required: true, unsure: true },
            { kind: "text", key: "representante", label: "Si es una sociedad o va representado: ¿quién lo representa?" },
            { kind: "choice", key: "asiste", label: "¿Va a asistir?", unsure: true, options: yesNo },
          ],
        },
      ],
    },
    {
      key: "reunion",
      title: "La asamblea",
      fields: [
        {
          kind: "choice",
          key: "tipo",
          label: "¿Qué asamblea?",
          required: true,
          unsure: true,
          options: [
            { value: "ordinaria", label: "Ordinaria (la anual u otra ordinaria)", help: "Balance, utilidades, nombramientos." },
            { value: "extraordinaria", label: "Extraordinaria", help: "Cambios a la escritura, capital, acciones, fusión o cierre." },
          ],
        },
        {
          kind: "info",
          key: "anual",
          title: "La asamblea anual debe tratar, al menos",
          body: "Se celebra una vez al año, dentro de los 4 meses después del cierre del ejercicio (art. 134 del Código de Comercio): 1) aprobar o no el balance general, el estado de pérdidas y ganancias y el informe de la administración (y del órgano de fiscalización, si lo hay); 2) nombrar o remover administradores y órgano de fiscalización, y fijar lo que se les paga; 3) decidir sobre la distribución de utilidades; 4) lo que diga la escritura social.",
          ...when("tipo", "ordinaria"),
        },
        {
          kind: "info",
          key: "extra",
          title: "Qué trata la asamblea extraordinaria",
          body: "Modificar la escritura (incluido aumentar o reducir capital o el plazo), crear acciones preferentes o bonos, adquirir o vender acciones propias, cambiar el valor de las acciones y lo demás que diga la ley o la escritura (art. 135 del Código de Comercio).",
          ...when("tipo", "extraordinaria"),
        },
        {
          kind: "choice",
          key: "temas",
          label: "Puntos de la agenda",
          required: true,
          multiple: true,
          options: [
            { value: "balance", label: "Balance general, estado de pérdidas y ganancias e informe de la administración" },
            { value: "nombramientos", label: "Nombrar o remover administradores y fijar su pago" },
            { value: "utilidades", label: "Distribución de utilidades o dividendos" },
            { value: "escritura", label: "Modificar la escritura social" },
            { value: "capital", label: "Aumento o reducción de capital" },
            { value: "acciones", label: "Emisión o transmisión de acciones" },
            { value: "contratos", label: "Autorizar un contrato, préstamo o garantía" },
            { value: "otro", label: "Otro" },
          ],
        },
        { kind: "textarea", key: "detalle", label: "Detalle de cada punto", required: true, help: "Montos, nombres, plazos: lo que se va a decidir." },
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
        { kind: "file", key: "estados_archivo", label: "Balance general y estado de pérdidas y ganancias", unsure: true, ...when("temas", "balance") },
        ...lugarFecha,
        {
          kind: "choice",
          key: "totalitaria",
          label: "¿Asisten todos los accionistas y aprueban la agenda?",
          required: true,
          unsure: true,
          help: "Si asisten todos y nadie se opone, la asamblea se puede hacer sin convocatoria (totalitaria, art. 156). Si no, hay que publicar la convocatoria al menos 15 días antes (art. 138).",
          options: [
            { value: "si", label: "Sí, todos (totalitaria)" },
            { value: "no", label: "No, hay que convocar" },
          ],
        },
        { kind: "text", key: "presidente", label: "¿Quién preside la asamblea?", unsure: true },
        { kind: "text", key: "secretario", label: "¿Quién es el secretario?", unsure: true },
        ...formaActa("el presidente y el secretario de la asamblea"),
        { kind: "file", key: "acta_anterior", label: "Última acta (para seguir la numeración)", unsure: true },
      ],
    },
  ],
};

export const resolucionesConsejo: IntakeForm = {
  id: "resoluciones-consejo",
  title: "Datos para las resoluciones del órgano de administración",
  services: ["resoluciones-del-organo-de-administracion"],
  summary: [
    "Datos de la sociedad",
    "Quiénes integran el consejo, con sus nombramientos",
    "Agenda o puntos a tratar",
    "Lugar, fecha y hora de la sesión",
    "Si va ante notario o solo el documento para que lo firmen los miembros",
  ],
  steps: [
    empresaStep(),
    {
      key: "consejo",
      title: "El consejo",
      intro: "BORRADOR por validar con la firma (pedido de Pablo, 17 dic 2026).",
      fields: [
        {
          kind: "choice",
          key: "organo",
          label: "¿Quién administra la sociedad?",
          required: true,
          options: [
            { value: "consejo", label: "Un consejo de administración" },
            { value: "unico", label: "Un administrador único" },
          ],
        },
        {
          kind: "group",
          key: "miembros",
          label: "Miembros del consejo (o el administrador único)",
          itemLabel: "Miembro",
          min: 1,
          max: 15,
          fields: [
            { kind: "text", key: "nombre", label: "Nombre completo", required: true },
            { kind: "text", key: "cargo", label: "Cargo", required: true, placeholder: "Ej.: presidente, secretario, vocal" },
            { kind: "file", key: "nombramiento", label: "Su nombramiento inscrito", required: true, unsure: true },
            { kind: "choice", key: "asiste", label: "¿Va a asistir?", unsure: true, options: yesNo },
          ],
        },
        {
          kind: "info",
          key: "quorum",
          title: "Quórum",
          body: "Salvo que la escritura pida más, el consejo sesiona con la mayoría de sus miembros y decide por mayoría de los presentes o representados (art. 167 del Código de Comercio). Un miembro solo puede representar a otro si la escritura lo permite (art. 165).",
          ...when("organo", "consejo"),
        },
      ],
    },
    {
      key: "sesion",
      title: "La sesión",
      fields: [
        { kind: "textarea", key: "agenda", label: "Agenda o puntos a tratar", required: true, placeholder: "Ej.: 1) autorizar un préstamo con el Banco X por Q 500,000; 2) nombrar gerente de ventas" },
        ...lugarFecha,
        ...formaActa("los miembros del consejo que asistan"),
        { kind: "file", key: "escritura", label: "Escritura constitutiva (para revisar facultades y quórum)", unsure: true },
        { kind: "file", key: "acta_anterior", label: "Última acta del consejo (para seguir la numeración)", unsure: true },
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
    "modificacion-o-traspaso-de-empresa-mercantil",
    "habilitacion-de-libros-contables-en-la-sat",
    "desmembracion-o-unificacion-de-finca",
  ],
  summary: ["Qué necesitas y ante qué registro", "Nombre y registro de la sociedad o empresa", "Para qué lo vas a usar", "Nombres propuestos, si es una reserva"],
  prefill: {
    "consulta-y-reserva-de-nombre-de-empresa-o-sociedad": { tramite: { que: "reserva" } },
    "certificaciones-y-constancias-registrales": { tramite: { que: "certificacion" } },
    "obligaciones-anuales-ante-el-registro-mercantil": { tramite: { que: "otro", registro: "mercantil" } },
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

export const corporativoForms = [modificacionSociedad, nombramientos, actualizacionAccionistas, transmisionAcciones, emisionTitulos, asamblea, resolucionesConsejo, certificacionPuntoActa, libros, tramiteRegistral];
