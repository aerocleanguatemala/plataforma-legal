import { describe, expect, it } from "vitest";
import { computeQuote, startingPrice } from "./engine";
import { pricingConfigSchema, type PricingConfigInput } from "./types";

const cfg = (input: PricingConfigInput) => pricingConfigSchema.parse(input);

const base = {
  currency: "GTQ",
  taxLabel: "IVA",
  taxRate: 0.12,
};

describe("computeQuote", () => {
  it("precio fijo: aplica IVA solo a líneas gravadas", () => {
    const c = cfg({
      ...base,
      type: "fixed",
      base: [
        { key: "hon", kind: "honorarios", label: "Honorarios", amount: 100000, taxable: true },
        { key: "reg", kind: "tasa_gubernamental", label: "Registro", amount: 20000, taxable: false },
      ],
    });
    const q = computeQuote(c, {});
    expect(q.status).toBe("priced");
    expect(q.taxableBase).toBe(100000);
    expect(q.tax).toBe(12000);
    expect(q.total).toBe(132000);
    expect(q.subtotals).toEqual({ honorarios: 100000, tasa_gubernamental: 20000 });
  });

  it("precio variable: suma opciones y unidades adicionales en la misma línea", () => {
    const c = cfg({
      ...base,
      type: "variable",
      base: [{ key: "hon", kind: "honorarios", label: "Honorarios", amount: 300000, taxable: true }],
      questions: [
        {
          key: "tipo",
          label: "Tipo",
          type: "select",
          options: [
            { value: "a", label: "A" },
            { value: "b", label: "B", add: [{ key: "hon", kind: "honorarios", label: "Honorarios", amount: 50000, taxable: true }] },
          ],
        },
        {
          key: "socios",
          label: "Socios",
          type: "number",
          min: 1,
          includedUnits: 2,
          perUnit: { key: "hon", kind: "honorarios", label: "Honorarios", amount: 10000, taxable: true },
        },
      ],
    });
    const q = computeQuote(c, { tipo: "b", socios: 5 });
    expect(q.status).toBe("priced");
    expect(q.lines).toHaveLength(1);
    expect(q.lines[0].amount).toBe(300000 + 50000 + 3 * 10000);
    expect(q.total).toBe(Math.round(380000 * 1.12));
  });

  it("marca preguntas obligatorias sin responder", () => {
    const c = cfg({
      ...base,
      type: "variable",
      questions: [{ key: "x", label: "X", type: "boolean" }],
    });
    expect(computeQuote(c, {}).status).toBe("incomplete");
    expect(computeQuote(c, {}).missing).toEqual(["x"]);
    expect(computeQuote(c, { x: false }).status).toBe("priced");
  });

  it("rechaza números fuera de rango", () => {
    const c = cfg({
      ...base,
      type: "variable",
      questions: [{ key: "n", label: "N", type: "number", min: 1, max: 10 }],
    });
    expect(computeQuote(c, { n: 0 }).missing).toEqual(["n"]);
    expect(computeQuote(c, { n: 11 }).missing).toEqual(["n"]);
    expect(computeQuote(c, { n: 2.5 }).missing).toEqual(["n"]);
  });

  it("pasa a cotización personalizada por opción o por umbral", () => {
    const c = cfg({
      ...base,
      type: "variable",
      questions: [
        { key: "e", label: "Extranjeros", type: "boolean", whenYes: { customQuote: true } },
        { key: "n", label: "Socios", type: "number", min: 1, customQuoteAbove: 10 },
      ],
    });
    expect(computeQuote(c, { e: true, n: 2 }).status).toBe("custom");
    expect(computeQuote(c, { e: false, n: 11 }).status).toBe("custom");
    expect(computeQuote(c, { e: false, n: 3 }).status).toBe("priced");
  });

  it("servicios personalizados nunca dan precio cerrado", () => {
    const c = cfg({ ...base, type: "custom" });
    expect(computeQuote(c, {}).status).toBe("custom");
    expect(startingPrice(c)).toBeNull();
  });

  it("error si una misma clave mezcla tipos de costo", () => {
    const c = cfg({
      ...base,
      type: "fixed",
      base: [
        { key: "x", kind: "honorarios", label: "A", amount: 1, taxable: true },
        { key: "x", kind: "terceros", label: "B", amount: 1, taxable: false },
      ],
    });
    expect(() => computeQuote(c, {})).toThrow();
  });
});

describe("startingPrice", () => {
  it("usa la opción más barata que no requiere cotización", () => {
    const c = cfg({
      ...base,
      type: "variable",
      base: [{ key: "hon", kind: "honorarios", label: "H", amount: 100000, taxable: true }],
      questions: [
        {
          key: "t",
          label: "T",
          type: "select",
          options: [
            { value: "caro", label: "Caro", add: [{ key: "hon", kind: "honorarios", label: "H", amount: 90000, taxable: true }] },
            { value: "barato", label: "Barato" },
            { value: "complejo", label: "Complejo", customQuote: true },
          ],
        },
      ],
    });
    expect(startingPrice(c)).toBe(112000);
  });
});

describe("preguntas de texto", () => {
  it("exigen respuesta si son obligatorias y no cambian el precio", () => {
    const c = pricingConfigSchema.parse({
      currency: "GTQ", taxLabel: "IVA", taxRate: 0.12, type: "fixed",
      base: [{ key: "h", kind: "honorarios", label: "H", amount: 100, taxable: false }],
      questions: [{ key: "contraparte", label: "Contraparte", type: "text" }],
    });
    expect(computeQuote(c, { contraparte: "  " }).missing).toEqual(["contraparte"]);
    expect(computeQuote(c, { contraparte: "ACME" }).total).toBe(100);
  });
});
