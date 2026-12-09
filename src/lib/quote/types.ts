import { z } from "zod";

/**
 * Tipos de costo. La plataforma siempre separa honorarios de los demás costos
 * para que el cliente vea qué cobra la firma y qué se paga a terceros.
 */
export const COMPONENT_KINDS = [
  "honorarios",
  "tasa_gubernamental",
  "gasto_notarial",
  "impuesto_documento",
  "terceros",
] as const;
export type ComponentKind = (typeof COMPONENT_KINDS)[number];

export const COMPONENT_KIND_LABELS: Record<ComponentKind, string> = {
  honorarios: "Honorarios profesionales",
  tasa_gubernamental: "Tasas registrales y gubernamentales",
  gasto_notarial: "Gastos notariales",
  impuesto_documento: "Impuestos y timbres del documento",
  terceros: "Costos de terceros",
};

/** Montos siempre en centavos (enteros) para evitar errores de redondeo. */
const amount = z.number().int().nonnegative();

export const priceLineSchema = z.object({
  /** Identificador de la línea; dos ajustes con la misma clave se suman. */
  key: z.string().min(1),
  kind: z.enum(COMPONENT_KINDS),
  label: z.string().min(1),
  amount,
  /** Si la línea está gravada con el impuesto de la jurisdicción (p. ej. IVA). */
  taxable: z.boolean(),
});
export type PriceLine = z.infer<typeof priceLineSchema>;

const optionSchema = z.object({
  value: z.string().min(1),
  label: z.string().min(1),
  add: z.array(priceLineSchema).default([]),
  /** Si se elige, el servicio pasa a cotización personalizada. */
  customQuote: z.boolean().default(false),
});

const baseQuestion = {
  key: z.string().regex(/^[a-z0-9_]+$/),
  label: z.string().min(1),
  help: z.string().optional(),
  required: z.boolean().default(true),
};

export const questionSchema = z.discriminatedUnion("type", [
  z.object({
    ...baseQuestion,
    type: z.literal("select"),
    options: z.array(optionSchema).min(2),
  }),
  z.object({
    ...baseQuestion,
    type: z.literal("boolean"),
    whenYes: optionSchema.omit({ value: true, label: true }).default({ add: [], customQuote: false }),
  }),
  z.object({
    ...baseQuestion,
    /** Texto libre: no afecta el precio, solo recoge información (p. ej. la contraparte). */
    type: z.literal("text"),
    multiline: z.boolean().default(false),
  }),
  z.object({
    ...baseQuestion,
    type: z.literal("number"),
    min: z.number().int().default(0),
    max: z.number().int().optional(),
    /** Unidades incluidas en el precio base antes de cobrar por unidad. */
    includedUnits: z.number().int().nonnegative().default(0),
    perUnit: priceLineSchema.optional(),
    /** Por encima de este valor se requiere cotización personalizada. */
    customQuoteAbove: z.number().int().optional(),
  }),
]);
export type PricingQuestion = z.infer<typeof questionSchema>;

export const pricingConfigSchema = z.object({
  type: z.enum(["fixed", "variable", "custom"]),
  currency: z.string().length(3),
  taxLabel: z.string().min(1),
  /** Tasa como decimal, p. ej. 0.12. */
  taxRate: z.number().min(0).max(1),
  base: z.array(priceLineSchema).default([]),
  questions: z.array(questionSchema).default([]),
  /** Texto para servicios de cotización personalizada, p. ej. "Desde Q 5,000". */
  indicativeNote: z.string().optional(),
});
export type PricingConfig = z.infer<typeof pricingConfigSchema>;
export type PricingConfigInput = z.input<typeof pricingConfigSchema>;

export type AnswerValue = string | number | boolean;
export type Answers = Record<string, AnswerValue>;

export type QuoteStatus = "priced" | "custom" | "incomplete";

export interface Quote {
  status: QuoteStatus;
  currency: string;
  lines: PriceLine[];
  subtotals: Partial<Record<ComponentKind, number>>;
  taxLabel: string;
  taxRate: number;
  taxableBase: number;
  tax: number;
  total: number;
  /** Preguntas obligatorias sin responder. */
  missing: string[];
  /** Por qué el servicio requiere cotización personalizada. */
  customReasons: string[];
}
