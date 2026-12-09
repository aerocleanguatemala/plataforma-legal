import { describe, expect, it } from "vitest";
import { renderTemplate, templateKeys, toBlocks, validateTemplate } from "./engine";
import { fechaEnLetras, montoEnLetras, numeroEnLetras } from "./letras";

describe("numeroEnLetras", () => {
  it.each([
    [0, "cero"], [1, "uno"], [16, "dieciséis"], [21, "veintiuno"], [35, "treinta y cinco"], [100, "cien"],
    [101, "ciento uno"], [555, "quinientos cincuenta y cinco"], [1000, "mil"], [1001, "mil uno"],
    [21000, "veintiún mil"], [100000, "cien mil"], [1000000, "un millón"], [2500000, "dos millones quinientos mil"],
    [2026, "dos mil veintiséis"], [31000000, "treinta y un millones"],
  ])("%i → %s", (n, s) => expect(numeroEnLetras(n)).toBe(s));
});

describe("montoEnLetras", () => {
  it("quetzales exactos", () => expect(montoEnLetras(500000)).toBe("cinco mil quetzales exactos"));
  it("con centavos", () => expect(montoEnLetras(2150)).toBe("veintiún quetzales con cincuenta centavos"));
  it("un quetzal", () => expect(montoEnLetras(100)).toBe("un quetzal exacto"));
});

describe("fechaEnLetras", () => {
  it("usa la fecha de Guatemala", () => {
    expect(fechaEnLetras(new Date("2026-12-09T03:00:00Z"))).toBe("ocho de diciembre de dos mil veintiséis");
  });
});

describe("plantillas", () => {
  const body = "# Carta\n\nEstimado **{{contraparte}}**:\n\n{{#si monto}}Adeuda {{monto}}.{{/si}}\n\nAtentamente,\n{{abogado_nombre}}";
  it("lista las claves", () => expect(templateKeys(body)).toEqual(["contraparte", "monto", "abogado_nombre"]));
  it("reemplaza, condiciona y arma bloques", () => {
    const r = renderTemplate(body, { contraparte: "Atlas", monto: "Q100", abogado_nombre: "Pablo" });
    expect(r.missing).toEqual([]);
    expect(r.blocks[0]).toEqual({ kind: "h1", runs: [{ text: "Carta", bold: false }] });
    expect(r.blocks[1].runs).toContainEqual({ text: "Atlas", bold: true });
    expect(r.blocks.map((b) => b.runs.map((x) => x.text).join(""))).toContain("Adeuda Q100.");
  });
  it("omite el bloque si no hay valor y marca faltantes", () => {
    const r = renderTemplate(body, { contraparte: "Atlas" });
    expect(r.blocks.some((b) => b.runs.some((x) => x.text.includes("Adeuda")))).toBe(false);
    expect(r.missing).toEqual(["abogado_nombre"]);
  });
  it("detecta errores de sintaxis", () => {
    expect(validateTemplate("{{#si a}} hola")).toHaveLength(1);
    expect(validateTemplate("{{ Nombre Cliente }}")[0]).toMatch(/No se reconoce/);
    expect(validateTemplate(body)).toEqual([]);
  });
  it("conserva los saltos de línea simples como líneas sin justificar", () => {
    const b = toBlocks("Señores\n**Atlas**\nPresente.\n\nTexto largo\n");
    expect(b.map((x) => x.lines)).toEqual(["line", "line", "last", undefined]);
    expect(b[1].runs).toEqual([{ text: "Atlas", bold: true }]);
  });
});
