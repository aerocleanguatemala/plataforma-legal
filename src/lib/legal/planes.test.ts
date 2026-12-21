import { describe, expect, it } from "vitest";
import { permanenciaMeses, planHasLitigio, planTerms } from "./planes";

const base = { slug: "x", name: "Prueba", priceMonthly: 290_000, features: ["Abogado asignado"], restrictions: ["Asesoría de 1 hora"] };
const sinLitigio = [{ name: "Asesorías (1 hora)", quantity: 2, period: "mes" as const }];
const conLitigio = [...sinLitigio, { name: "Litigio", quantity: 1, period: "año" as const }];

describe("términos por plan", () => {
  it("detecta litigio y la permanencia", () => {
    expect(planHasLitigio(sinLitigio)).toBe(false);
    expect(permanenciaMeses(sinLitigio)).toBe(3);
    expect(permanenciaMeses(conLitigio)).toBe(12);
  });

  it("calcula el anual como 10 mensualidades y lista cupos y restricciones", () => {
    const doc = planTerms(base, conLitigio);
    const text = JSON.stringify(doc);
    expect(doc.title).toBe("Términos y condiciones del Plan Prueba");
    expect(text).toContain("29,000.00");
    expect(text).toContain("2,900.00");
    expect(text).toContain("1 al año: Litigio.");
    expect(text).toContain("Asesoría de 1 hora");
    expect(doc.sections.some((s) => s.id === "litigio")).toBe(true);
    expect(text).toContain("12 meses");
  });

  it("un plan sin litigio no menciona litigio ni 12 meses", () => {
    const text = JSON.stringify(planTerms(base, sinLitigio));
    expect(text).not.toMatch(/litigio/i);
    expect(text).not.toContain("12 meses");
    expect(text).toContain("3 meses");
  });
});
