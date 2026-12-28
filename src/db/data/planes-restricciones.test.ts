import { describe, expect, it } from "vitest";
import { TARJETA, terminosDelPlan } from "./planes-restricciones";

describe("restricciones de los planes", () => {
  it("la tarjeta muestra como máximo 8", () => {
    for (const list of Object.values(TARJETA)) expect(list.length).toBeLessThanOrEqual(8);
  });
  it("cada plan solo muestra lo que le aplica", () => {
    const t = (s: "arranque" | "pyme" | "empresa") => terminosDelPlan(s).map((x) => x.titulo);
    expect(t("arranque")).not.toContain("Litigio incluido");
    expect(t("pyme")).toContain("Litigio incluido");
    expect(t("pyme")).not.toContain("Sociedad");
    expect(t("empresa")).toContain("Sociedad");
    expect(terminosDelPlan("arranque").flatMap((s) => s.items).join(" ")).not.toContain("presenciales");
  });
});
