import {
  COMPONENT_KINDS,
  type Answers,
  type PriceLine,
  type PricingConfig,
  type Quote,
} from "./types";

/**
 * Motor de cotización. Función pura: misma entrada, mismo resultado.
 * Se usa en el navegador (precio en vivo) y en el servidor (precio que se guarda),
 * y el servidor siempre recalcula: nunca confía en el precio que envía el cliente.
 */
export function computeQuote(config: PricingConfig, answers: Answers): Quote {
  const lines = new Map<string, PriceLine>();
  const missing: string[] = [];
  const customReasons: string[] = [];

  const addLine = (line: PriceLine) => {
    const existing = lines.get(line.key);
    if (existing) {
      if (existing.kind !== line.kind || existing.taxable !== line.taxable) {
        throw new Error(
          `Configuración inválida: la línea "${line.key}" tiene tipos distintos`,
        );
      }
      existing.amount += line.amount;
    } else {
      lines.set(line.key, { ...line });
    }
  };

  if (config.type === "custom") {
    customReasons.push("Este servicio requiere la evaluación de un abogado.");
  }

  config.base.forEach(addLine);

  for (const q of config.questions) {
    const raw = answers[q.key];
    const isEmpty = raw === undefined || raw === "" || raw === null;

    if (q.type === "select") {
      if (isEmpty) {
        if (q.required) missing.push(q.key);
        continue;
      }
      const opt = q.options.find((o) => o.value === String(raw));
      if (!opt) {
        missing.push(q.key);
        continue;
      }
      opt.add.forEach(addLine);
      if (opt.customQuote) customReasons.push(`${q.label}: ${opt.label}`);
    } else if (q.type === "boolean") {
      if (isEmpty) {
        if (q.required) missing.push(q.key);
        continue;
      }
      const yes = raw === true || raw === "true" || raw === "si";
      if (yes) {
        q.whenYes.add.forEach(addLine);
        if (q.whenYes.customQuote) customReasons.push(q.label);
      }
    } else if (q.type === "text") {
      if (q.required && (isEmpty || String(raw).trim() === "")) missing.push(q.key);
    } else {
      if (isEmpty) {
        if (q.required) missing.push(q.key);
        continue;
      }
      const n = Number(raw);
      if (!Number.isInteger(n) || n < q.min || (q.max !== undefined && n > q.max)) {
        missing.push(q.key);
        continue;
      }
      if (q.customQuoteAbove !== undefined && n > q.customQuoteAbove) {
        customReasons.push(`${q.label}: más de ${q.customQuoteAbove}`);
      }
      const extra = Math.max(0, n - q.includedUnits);
      if (q.perUnit && extra > 0) {
        addLine({ ...q.perUnit, amount: q.perUnit.amount * extra });
      }
    }
  }

  const finalLines = [...lines.values()].filter((l) => l.amount > 0);
  const subtotals: Quote["subtotals"] = {};
  for (const kind of COMPONENT_KINDS) {
    const sum = finalLines.filter((l) => l.kind === kind).reduce((a, l) => a + l.amount, 0);
    if (sum > 0) subtotals[kind] = sum;
  }
  const taxableBase = finalLines.filter((l) => l.taxable).reduce((a, l) => a + l.amount, 0);
  const tax = Math.round(taxableBase * config.taxRate);
  const net = finalLines.reduce((a, l) => a + l.amount, 0);

  const status: Quote["status"] =
    missing.length > 0 ? "incomplete" : customReasons.length > 0 ? "custom" : "priced";

  return {
    status,
    currency: config.currency,
    lines: finalLines,
    subtotals,
    taxLabel: config.taxLabel,
    taxRate: config.taxRate,
    taxableBase,
    tax,
    total: net + tax,
    missing,
    customReasons,
  };
}

/** Precio "desde", SIN IVA: el mínimo posible eligiendo la opción más barata de cada pregunta. Se muestra "+ IVA", igual que los planes. */
export function startingPrice(config: PricingConfig): number | null {
  if (config.type === "custom") return null;
  const answers: Answers = {};
  for (const q of config.questions) {
    if (q.type === "select") {
      const priced = q.options.filter((o) => !o.customQuote);
      if (priced.length === 0) return null;
      const cheapest = priced.reduce((min, o) =>
        sum(o.add) < sum(min.add) ? o : min,
      );
      answers[q.key] = cheapest.value;
    } else if (q.type === "boolean") {
      answers[q.key] = false;
    } else if (q.type === "text") {
      answers[q.key] = "x";
    } else {
      answers[q.key] = Math.max(q.min, 0);
    }
  }
  const quote = computeQuote(config, answers);
  return quote.status === "priced" ? quote.total - quote.tax : null;
}

function sum(lines: PriceLine[]) {
  return lines.reduce((a, l) => a + l.amount, 0);
}

export function formatMoney(cents: number, currency: string) {
  return new Intl.NumberFormat("es-GT", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(cents / 100);
}
