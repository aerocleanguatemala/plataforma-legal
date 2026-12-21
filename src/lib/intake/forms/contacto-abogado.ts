import type { IntakeForm } from "../types";

/**
 * Servicios nuevos del 21 dic: Pablo pidió no pedir información de entrada. El abogado contacta primero al
 * cliente y le dice qué documentos necesita. Solo se piden datos de contacto y una descripción breve.
 */
export const contactoAbogado: IntakeForm = {
  id: "contacto-abogado",
  title: "Cuéntanos tu caso",
  callFirst: true,
  services: [
    "cumplimiento-del-decreto-15-2026-administradores-gerentes-y-beneficiario-final",
    "constitucion-de-asociacion-civil-ong-o-fundacion",
    "inscripcion-como-proveedor-del-estado-rgae",
    "registro-sanitario-o-licencia-sanitaria-mspas",
    "queja-ante-diaco-defensa-del-consumidor",
    "titulacion-supletoria",
    "regimen-de-propiedad-horizontal-condominios-y-edificios",
    "proceso-sucesorio-extrajudicial-intestado-o-testamentario-ante-notario",
    "divorcio-voluntario-mutuo-acuerdo",
    "pension-alimenticia-convenio-o-demanda",
    "identificacion-de-persona-o-de-tercero-jurisdiccion-voluntaria-notarial",
    "rectificacion-de-partida-o-asiento-en-renap",
    "declaracion-de-union-de-hecho-ante-notario",
    "matrimonio-civil-ante-notario",
    "permiso-de-trabajo-para-extranjeros-mintrab-y-residencia-migracion",
    "autorizacion-notarial-para-salida-del-pais-de-menores",
  ],
  summary: ["Tu nombre y cómo contactarte", "Una descripción breve de lo que necesitas", "El abogado te contacta primero y te dice qué documentos hacen falta"],
  steps: [
    {
      key: "caso",
      title: "Tu caso",
      intro: "No necesitas reunir documentos todavía. Un abogado te contactará primero para entender tu caso y decirte exactamente qué hace falta.",
      fields: [
        { kind: "text", key: "nombre", label: "Tu nombre completo", required: true },
        { kind: "textarea", key: "descripcion", label: "¿Qué necesitas?", required: true, placeholder: "Cuéntanos en pocas líneas tu situación." },
        {
          kind: "choice",
          key: "contacto",
          label: "¿Cómo prefieres que te contactemos?",
          required: true,
          options: [
            { value: "llamada", label: "Llamada" },
            { value: "videollamada", label: "Videollamada" },
            { value: "whatsapp", label: "WhatsApp" },
          ],
        },
        { kind: "text", key: "horario", label: "¿En qué horario te queda mejor?" },
        { kind: "file", key: "documento", label: "Algún documento que ya tengas (opcional)", help: "Opcional. Si no tienes nada a mano, el abogado te lo pedirá después." },
      ],
    },
  ],
};
