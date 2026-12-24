import { describe, expect, it } from "vitest";
import { isNotarialService, phasesFor } from "./templates";

describe("fases por servicio", () => {
  it("sociedad: datos, revisión, escritura, firma, Registro y entrega", () => {
    const list = phasesFor("constitucion-de-sociedad-anonima", "corporativo", false);
    expect(list.map((p) => p.key)).toEqual(["datos", "revision", "redaccion", "firma", "ingreso", "inscripcion", "entrega"]);
    expect(list.find((p) => p.kind === "firma")).toBeTruthy();
    expect(list.find((p) => p.kind === "comprobante")?.label).toMatch(/Registro Mercantil/);
  });

  it("cada lista empieza con datos y termina con entrega, con claves únicas", () => {
    for (const [slug, rubro, lit] of [
      ["x", "corporativo", false],
      ["x", "propiedad-intelectual", false],
      ["x", "litigio", true],
    ] as const) {
      const list = phasesFor(slug, rubro, lit);
      expect(list[0].kind).toBe("datos");
      expect(list.at(-1)!.kind).toBe("entrega");
      expect(new Set(list.map((p) => p.key)).size).toBe(list.length);
    }
  });

  it("documentos notariales: firma ante notario; con registro, comprobante e inscripción", () => {
    const mandato = phasesFor("mandato-especial", "corporativo", false).map((p) => p.key);
    expect(mandato).toEqual(["datos", "revision", "redaccion", "firma", "ingreso", "inscripcion", "entrega"]);
    const decl = phasesFor("declaracion-jurada", "notarial", false);
    expect(decl.map((p) => p.key)).toEqual(["datos", "revision", "redaccion", "firma", "entrega"]);
    expect(phasesFor("contrato-de-distribucion", "contratos-mercantiles", false).some((p) => p.kind === "firma")).toBe(false);
    expect(isNotarialService("constitucion-de-sociedad-anonima")).toBe(true);
    expect(isNotarialService("acuerdo-de-confidencialidad")).toBe(false);
  });
});
