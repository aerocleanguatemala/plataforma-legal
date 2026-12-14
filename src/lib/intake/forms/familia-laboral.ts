import type { IntakeForm } from "../types";
import { avisoTerceros, empresaStep, onlyIf, otrosDocumentos, yesNo } from "../blocks";

/**
 * Familia (testamento, donación) y laboral (reglamento interior, asesoría en despidos).
 * BORRADOR: campos propuestos por Claude, pendientes de validar con la firma.
 */

export const familia: IntakeForm = {
  id: "familia",
  title: "Datos para tu testamento o donación",
  services: ["testamento", "donacion"],
  summary: ["Tus datos y tu DPI", "Qué bienes quieres incluir (en general)", "A quiénes (solo nombre y relación)", "Si ya tienes un testamento o una escritura anterior"],
  prefill: { testamento: { tramite: { tipo: "testamento" } }, donacion: { tramite: { tipo: "donacion" } } },
  steps: [
    {
      key: "tramite",
      title: "El trámite",
      fields: [
        {
          kind: "choice",
          key: "tipo",
          label: "¿Qué necesitas?",
          required: true,
          options: [
            { value: "testamento", label: "Hacer o cambiar mi testamento" },
            { value: "donacion", label: "Donar un bien a otra persona" },
          ],
        },
        { kind: "text", key: "nombre", label: "Tu nombre completo", required: true },
        { kind: "file", key: "dpi", label: "Tu DPI (ambos lados)", required: true },
        { kind: "text", key: "estado_civil", label: "Estado civil", unsure: true },
        ...onlyIf("tipo", "testamento", [
          { kind: "choice", key: "anterior", label: "¿Ya tienes un testamento?", required: true, unsure: true, options: yesNo },
        ]),
      ],
    },
    {
      key: "bienes",
      title: "Bienes y beneficiarios",
      intro: "Una descripción general es suficiente. El abogado te pedirá los documentos exactos (por ejemplo, la inscripción de un inmueble) cuando los necesite.",
      fields: [
        avisoTerceros,
        { kind: "textarea", key: "bienes", label: "¿Qué bienes quieres incluir?", required: true, unsure: true, placeholder: "Ej.: una casa en zona 15, un vehículo, acciones de una empresa" },
        { kind: "textarea", key: "beneficiarios", label: "¿A quién o a quiénes? (nombre y relación contigo)", required: true, unsure: true, placeholder: "Ej.: Ana López, mi hija" },
        { kind: "textarea", key: "condiciones", label: "¿Alguna condición o deseo especial?", unsure: true },
        { kind: "text", key: "bien_registro", label: "Si es un inmueble o vehículo: finca, folio y libro, o placa", unsure: true, showIf: { key: "tramite.tipo", equals: "donacion" } },
        { kind: "file", key: "bien_documento", label: "Escritura, certificación o tarjeta de circulación del bien", unsure: true, showIf: { key: "tramite.tipo", equals: "donacion" } },
        { kind: "file", key: "beneficiario_dpi", label: "DPI de quien recibe la donación", unsure: true, help: "Opcional. Solo si ya te lo compartió.", showIf: { key: "tramite.tipo", equals: "donacion" } },
        otrosDocumentos(),
      ],
    },
  ],
};

export const laboral: IntakeForm = {
  id: "laboral",
  title: "Datos para tu asesoría laboral",
  services: [
    "reglamento-interior-de-trabajo",
    "asesoria-en-terminacion-laboral-y-despidos",
    "acta-administrativa-laboral-llamada-de-atencion-o-sancion",
    "inscripcion-patronal-en-el-igss",
  ],
  summary: ["Datos de la empresa", "Cuántos trabajadores tiene y en qué trabajan", "Para un despido: la situación del trabajador, sin datos sensibles", "Contratos y reglamentos que ya tengas"],
  prefill: {
    "reglamento-interior-de-trabajo": { asunto: { tipo: "reglamento" } },
    "asesoria-en-terminacion-laboral-y-despidos": { asunto: { tipo: "despido" } },
    "acta-administrativa-laboral-llamada-de-atencion-o-sancion": { asunto: { tipo: "acta" } },
    "inscripcion-patronal-en-el-igss": { asunto: { tipo: "igss" } },
  },
  steps: [
    empresaStep(),
    {
      key: "asunto",
      title: "El asunto",
      fields: [
        {
          kind: "choice",
          key: "tipo",
          label: "¿Qué necesitas?",
          required: true,
          options: [
            { value: "reglamento", label: "Un reglamento interior de trabajo" },
            { value: "despido", label: "Terminar la relación con un trabajador" },
            { value: "acta", label: "Documentar una llamada de atención o una sanción" },
            { value: "igss", label: "Inscribir a la empresa como patrono en el IGSS" },
          ],
        },
        { kind: "number", key: "trabajadores", label: "¿Cuántos trabajadores tiene la empresa?", min: 1, required: true, unsure: true },
        { kind: "textarea", key: "actividad", label: "¿A qué se dedica la empresa y qué puestos tiene?", required: true },
        ...onlyIf("tipo", "reglamento", [
          { kind: "choice", key: "tiene_reglamento", label: "¿Ya tienen un reglamento aprobado?", required: true, unsure: true, options: yesNo },
        ]),
        ...onlyIf("tipo", "despido", [
          avisoTerceros,
          { kind: "text", key: "puesto", label: "Puesto del trabajador", required: true },
          { kind: "date", key: "inicio", label: "¿Desde cuándo trabaja con ustedes?", required: true, unsure: true },
          { kind: "textarea", key: "motivo", label: "¿Qué pasó? ¿Por qué quieren terminar la relación?", required: true },
          { kind: "choice", key: "contrato", label: "¿Tiene contrato de trabajo por escrito?", required: true, unsure: true, options: yesNo },
        ]),
        otrosDocumentos("Contratos, reglamentos o documentos que ya tengan"),
      ],
    },
  ],
};

export const familiaLaboralForms = [familia, laboral];
