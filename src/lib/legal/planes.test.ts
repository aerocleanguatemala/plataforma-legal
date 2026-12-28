import { describe, expect, it } from "vitest";
import { hasPlanTerms, planTerms } from "./planes";

const allowances = [
  { name: "Documentos", quantity: 6, period: "mes" as const },
  { name: "Litigio (gastos aparte)", quantity: 1, period: "año" as const },
];

describe("términos por plan", () => {
  it("arma precio, cupos y las restricciones de ese plan", () => {
    const doc = planTerms({ slug: "pyme", name: "Pyme", priceMonthly: 290_000, features: ["Abogado asignado a tu empresa", "Pago anual: Q29,000"] }, allowances);
    const text = JSON.stringify(doc);
    expect(doc.title).toBe("Términos y condiciones del Plan Pyme");
    expect(text).toContain("2,900.00");
    expect(text).toContain("29,000.00");
    expect(text).toContain("1 al año: Litigio (gastos aparte).");
    expect(text).toContain("Abogado asignado a tu empresa.");
    expect(text).not.toContain("Pago anual: Q29,000.");
    expect(doc.sections.map((s) => s.id)).toContain("litigio-incluido");
    expect(new Set(doc.sections.map((s) => s.id)).size).toBe(doc.sections.length);
  });

  it("Arranque no trae la sección de litigio", () => {
    const doc = planTerms({ slug: "arranque", name: "Arranque", priceMonthly: 99_000, features: [] }, []);
    expect(doc.sections.map((s) => s.id)).not.toContain("litigio-incluido");
    expect(JSON.stringify(doc)).toContain("3 meses");
  });

  it("solo los tres planes tienen términos propios", () => {
    expect(hasPlanTerms("pyme")).toBe(true);
    expect(hasPlanTerms("otro")).toBe(false);
  });
});
