/**
 * Formularios de requisitos por servicio: lo que el cliente entrega para que el abogado pueda empezar.
 * Los formularios se definen en código (src/lib/intake/forms) a partir de lo que valida la firma.
 */

/** Muestra el campo solo si otro campo (del mismo nivel o del nivel superior) tiene cierto valor. */
export type ShowIf = { key: string; equals: string | string[] };

type Base = {
  key: string;
  label: string;
  help?: string;
  required?: boolean;
  showIf?: ShowIf;
  /** Ofrece "No sé, quiero que un abogado me ayude"; si se marca, el campo deja de ser obligatorio. */
  unsure?: boolean;
};

export type Option = { value: string; label: string; help?: string };

export type Field =
  | (Base & { kind: "text" | "textarea" | "email" | "tel" | "date"; placeholder?: string })
  | (Base & { kind: "money"; suggested?: number; placeholder?: string })
  | (Base & { kind: "number"; min?: number; max?: number; suffix?: string })
  | (Base & { kind: "choice"; options: Option[]; multiple?: boolean })
  | (Base & { kind: "file" })
  | (Base & { kind: "group"; itemLabel: string; min?: number; max?: number; fields: Field[] })
  | { kind: "info"; key: string; title: string; body?: string; table?: { head: string[]; rows: string[][] }; source?: string; showIf?: ShowIf };

export type Step = { key: string; title: string; intro?: string; fields: Field[] };

export type IntakeForm = {
  id: string;
  title: string;
  /** Servicios (slug) que usan este formulario. */
  services: string[];
  /** Resumen para la ficha pública del servicio: "Lo que te vamos a pedir". */
  summary: string[];
  steps: Step[];
  /** Respuestas que se llenan solas según el servicio pedido (p. ej., el tipo de cambio o de contrato). */
  prefill?: Record<string, IntakeAnswers>;
  /** Formularios donde hablar con un abogado es lo primero (litigio): el botón de llamada se destaca. */
  callFirst?: boolean;
};

/** Archivo subido en un campo de tipo "file". */
export type FileRef = { id: string; name: string };

export type IntakeValue = string | string[] | number | boolean | FileRef | null | IntakeAnswers | IntakeAnswers[];
export type IntakeAnswers = { [key: string]: IntakeValue };

/** Sufijo de la casilla "No sé" de un campo. */
export const UNSURE = "__nose";
