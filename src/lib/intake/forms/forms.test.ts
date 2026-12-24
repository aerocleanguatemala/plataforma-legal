import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { slugify } from "@/lib/slug";
import { INTAKE_FORMS, formForService, prefillFor } from ".";
import { checklist, sanitize } from "../logic";
import { EXPLICACIONES } from "@/db/data/explicaciones";
import type { Field, IntakeForm } from "../types";
import { DELIVERABLES_BY_SERVICE } from "../entregables";

const tsv = readFileSync(path.join(__dirname, "../../../db/data/catalogo-propuesto.tsv"), "utf8").trim().split("\n").slice(1);
const catalog = tsv.map((l) => slugify(l.split("\t")[2]).slice(0, 120));

describe("formularios de requisitos", () => {
  it("todos los servicios del catálogo tienen formulario", () => {
    expect(catalog.filter((s) => !formForService(s))).toEqual([]);
  });

  it("cada servicio tiene entregables y no sobran entregables", () => {
    expect(catalog.filter((s) => !DELIVERABLES_BY_SERVICE[s]?.length)).toEqual([]);
    expect(Object.keys(DELIVERABLES_BY_SERVICE).filter((s) => !catalog.includes(s))).toEqual([]);
  });

  it("cada formulario pide al menos un documento antes de pagar", () => {
    for (const f of INTAKE_FORMS) {
      const files = checklist(f, prefillFor(f, f.services[0])).flatMap((s) => s.items.filter((i) => i.file));
      expect(files.length, f.id).toBeGreaterThan(0);
    }
  });

  it("cada servicio está en un solo formulario y existe en el catálogo", () => {
    const all = INTAKE_FORMS.flatMap((f) => f.services);
    expect(all.length).toBe(new Set(all).size);
    expect(all.filter((s) => !catalog.includes(s))).toEqual([]);
    expect(new Set(INTAKE_FORMS.map((f) => f.id)).size).toBe(INTAKE_FORMS.length);
  });

  const checkFields = (form: IntakeForm, fields: Field[], where: string, outer: string[], stepKeys: Record<string, string[]>) => {
    const keys = fields.map((f) => f.key);
    expect(keys.length, `claves repetidas en ${where}`).toBe(new Set(keys).size);
    for (const f of fields) {
      if (f.showIf) {
        const k = f.showIf.key;
        if (k.includes(".")) {
          const [s, fk] = k.split(".");
          expect(stepKeys[s]?.includes(fk), `${form.id}: ${where}.${f.key} depende de ${k}`).toBe(true);
        } else expect([...keys, ...outer].includes(k), `${form.id}: ${where}.${f.key} depende de ${k}`).toBe(true);
      }
      if (f.kind === "group") checkFields(form, f.fields, `${where}.${f.key}`, keys, stepKeys);
    }
  };

  for (const form of INTAKE_FORMS)
    it(`${form.id}: estructura válida y valores precargados aceptados`, () => {
      expect(new Set(form.steps.map((s) => s.key)).size).toBe(form.steps.length);
      const stepKeys = Object.fromEntries(form.steps.map((s) => [s.key, s.fields.map((f) => f.key)]));
      for (const s of form.steps) checkFields(form, s.fields, s.key, [], stepKeys);
      expect(form.summary.length).toBeGreaterThan(0);
      for (const [slug, pre] of Object.entries(form.prefill ?? {})) {
        expect(form.services).toContain(slug);
        const clean = sanitize(form, pre);
        for (const [step, vals] of Object.entries(pre)) expect(clean[step], `${form.id} ${slug}`).toMatchObject(vals as object);
      }
    });

  it("la ficha muestra solo las preguntas del tipo de contrato pedido", () => {
    const f = formForService("contrato-de-franquicia")!;
    const labels = checklist(f, prefillFor(f, "contrato-de-franquicia")).flatMap((st) => st.items.map((i) => i.label));
    expect(labels).toContain("Marca que se franquicia");
    expect(labels).toContain("Tu DPI (ambos lados) o pasaporte");
    expect(labels).not.toContain("Placa");
    expect(labels).not.toContain("¿Qué contrato necesitas?");
  });

  it("las explicaciones de contratos son de servicios del catálogo", () => {
    expect(Object.keys(EXPLICACIONES).filter((s) => !catalog.includes(s))).toEqual([]);
  });
});
