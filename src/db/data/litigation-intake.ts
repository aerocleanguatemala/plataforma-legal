import type { PricingQuestion } from "../../lib/quote/types";

/** Preguntas de intake que todo asunto de litigio necesita (incluye verificación de conflicto de interés). */
export const LITIGATION_INTAKE: PricingQuestion[] = [
  {
    key: "contraparte",
    label: "¿Contra quién es la disputa?",
    help: "Nombre de la persona o empresa. Lo usamos para verificar que no tengamos conflicto de interés.",
    type: "text",
    required: true,
    multiline: false,
  },
  {
    key: "descripcion",
    label: "Describe brevemente el problema",
    type: "text",
    required: true,
    multiline: true,
  },
  {
    key: "monto",
    label: "Monto aproximado en disputa (Q)",
    type: "number",
    required: false,
    min: 0,
    includedUnits: 0,
  },
];
