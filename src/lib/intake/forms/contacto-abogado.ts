import { SERVICIOS_COTIZAR } from "@/db/data/servicios-cotizar";
import type { IntakeForm } from "../types";

/**
 * Servicios nuevos del 21 dic: Pablo pidió no pedir información de entrada. El abogado contacta primero al
 * cliente y le dice qué documentos necesita. Solo se piden datos de contacto y una descripción breve.
 */
export const contactoAbogado: IntakeForm = {
  id: "contacto-abogado",
  title: "Cuéntanos tu caso",
  callFirst: true,
  services: SERVICIOS_COTIZAR,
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
