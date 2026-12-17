import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { slugify } from "@/lib/slug";
import { SERVICE_COSTS } from "./costos-oficiales";
import { RESUMENES } from "./resumenes";
import { NEEDS } from "./needs";
import { CONFLICT_CHOICES } from "./conflictos";
import { PRECIOS } from "./precios";

const tsv = readFileSync(path.join(__dirname, "catalogo-propuesto.tsv"), "utf8").trim().split("\n").slice(1);
const rows = tsv.map((l) => l.split("\t"));
const catalog = rows.map((r) => slugify(r[2]).slice(0, 120));

describe("fichas del catálogo", () => {
  it("cada servicio tiene texto sencillo y costos oficiales", () => {
    expect(catalog.filter((s) => !RESUMENES[s])).toEqual([]);
    expect(catalog.filter((s) => !SERVICE_COSTS[s])).toEqual([]);
  });
  it("no hay textos ni costos de servicios que ya no existen", () => {
    expect(Object.keys(RESUMENES).filter((s) => !catalog.includes(s))).toEqual([]);
    expect(Object.keys(SERVICE_COSTS).filter((s) => !catalog.includes(s))).toEqual([]);
  });
  it("las entradas por necesidad y por conflicto apuntan a servicios del catálogo", () => {
    const names = rows.map((r) => r[2]);
    for (const n of NEEDS) for (const s of [...n.services, ...(n.extras ?? [])]) expect(names, n.slug).toContain(s);
    for (const c of CONFLICT_CHOICES) expect(catalog, c.title).toContain(c.service);
  });
  it("cada costo tiene monto y a quién se paga", () => {
    for (const [slug, c] of Object.entries(SERVICE_COSTS))
      for (const l of c.lineas) expect(l.monto && l.paga && l.concepto, slug).toBeTruthy();
  });
  it("los precios del fundador son de servicios del catálogo que no son litigio", () => {
    const lit = new Set(rows.filter((r) => r[0] === "Resolución de conflictos").map((r) => slugify(r[2])));
    for (const slug of Object.keys(PRECIOS)) {
      expect(catalog, slug).toContain(slug);
      expect(lit.has(slug), slug).toBe(false);
    }
  });
});
