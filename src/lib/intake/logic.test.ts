import { describe, expect, it } from "vitest";
import { constitucionSociedad as form } from "./forms/constitucion-sociedad";
import { dropFiles, fileIds, progress, sanitize, summarize, unsureLabels, validateForm, validateStep } from "./logic";
import { UNSURE } from "./types";

const dpi = (id: string) => ({ id, name: `${id}.pdf` });
const complete = {
  sociedad: {
    denominacion: "Ejemplo, S.A.",
    nombre_comercial: "Ejemplo",
    giro: "Venta de aires acondicionados",
    direccion: "6a avenida 1-23, zona 10, Guatemala",
    capital_autorizado: 499999.99,
    capital_pagado: 5000,
    tipo_aportacion: "dineraria",
    recibo_domicilio: dpi("r"),
  },
  socios: {
    socios: [
      { tipo: "individual", nombre: "Ana López", dpi: dpi("a"), participacion: 60 },
      { tipo: "sociedad", sociedad_nombre: "Inversiones X, S.A.", representante: "Luis P.", representante_dpi: dpi("b"), representante_nombramiento: dpi("c"), participacion: 40 },
    ],
  },
  administracion: { forma: "unico", administrador: "Ana López", rep_mismo: "si", representante_nit: "1234567-8", gerentes: [] },
  impuestos: { regimen_isr: "utilidades", regimen_iva: "general" },
  contador: { tiene: "no" },
};

describe("formulario de constitución", () => {
  it("acepta un formulario completo", () => {
    expect(validateForm(form, sanitize(form, complete))).toEqual({});
    expect(progress(form, sanitize(form, complete))).toEqual({ done: 5, total: 5 });
  });

  it("pide los obligatorios y al menos un socio", () => {
    const e = validateStep(form.steps[1], {});
    expect(e.socios).toMatch(/al menos/);
    const e2 = validateStep(form.steps[0], {});
    expect(Object.keys(e2)).toEqual(expect.arrayContaining(["denominacion", "giro", "capital_autorizado"]));
  });

  it("valida campos condicionales dentro de un grupo", () => {
    const e = validateStep(form.steps[1], { socios: [{ tipo: "sociedad" }] });
    expect(e["socios.0.representante_dpi"]).toBeDefined();
    expect(e["socios.0.dpi"]).toBeUndefined();
  });

  it("pide describir los bienes si la aportación no es dineraria", () => {
    const sociedad = { ...complete.sociedad, tipo_aportacion: "ambas" };
    expect(validateStep(form.steps[0], sociedad as never)).toHaveProperty("bienes_aportados");
    expect(validateStep(form.steps[0], { ...sociedad, bienes_aportados: "Un camión" } as never)).toEqual({});
  });

  it("'No sé' quita la obligación y queda registrado", () => {
    const a = sanitize(form, { ...complete, sociedad: { ...complete.sociedad, capital_autorizado: undefined, ["capital_autorizado" + UNSURE]: true } });
    expect(validateStep(form.steps[0], a.sociedad as never)).toEqual({});
    expect(unsureLabels(form, a)).toEqual(["Capital autorizado (Q)"]);
  });

  it("sanitize descarta claves desconocidas, opciones inválidas y campos ocultos", () => {
    const a = sanitize(form, {
      hack: { x: 1 },
      sociedad: { denominacion: "X", extra: "nope", capital_autorizado: "499,999.99" },
      administracion: { forma: "otra", rep_mismo: "si", representante: "oculto" },
      contador: { tiene: "no", nombre: "no debería quedar" },
    });
    expect(a.hack).toBeUndefined();
    expect(a.sociedad).toEqual({ denominacion: "X", capital_autorizado: 499999.99 });
    expect(a.administracion).toEqual({ rep_mismo: "si" });
    expect(a.contador).toEqual({ tiene: "no" });
  });

  it("lista los archivos y arma el resumen legible", () => {
    const a = sanitize(form, complete);
    expect(fileIds(a).sort()).toEqual(["a", "b", "c", "r"]);
    const s = summarize(form, a);
    const capital = s[0].items.find((i) => i.label.startsWith("Capital autorizado"));
    expect(capital?.value).toBe("Q 499,999.99");
    const socios = s[1].items[0].group!;
    expect(socios).toHaveLength(2);
    expect(socios[1].items.find((i) => i.label.startsWith("Nombre de la sociedad"))?.value).toBe("Inversiones X, S.A.");
  });

  it("dropFiles quita archivos ajenos sin tocar el resto", () => {
    const a = dropFiles(sanitize(form, complete), new Set(["a", "c"]));
    expect(fileIds(a).sort()).toEqual(["a", "c"]);
    const s2 = (a.socios as { socios: Record<string, unknown>[] }).socios[1];
    expect(s2.representante_dpi).toBeUndefined();
    expect(s2.representante).toBe("Luis P.");
  });
});
