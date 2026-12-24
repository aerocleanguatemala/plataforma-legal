import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONFLICT_CHOICES } from "@/db/data/conflictos";
import { NEEDS } from "@/db/data/needs";
import { RESUMENES } from "@/db/data/resumenes";
import { SINONIMOS } from "@/db/data/sinonimos";
import { createSearch, normalize, type SearchItem } from "./search";
import { slugify } from "./slug";

const items: SearchItem[] = readFileSync(path.join(__dirname, "../db/data/catalogo-propuesto.tsv"), "utf8")
  .trim()
  .split("\n")
  .slice(1)
  .map((l) => {
    const [category, area, name] = l.split("\t");
    const slug = slugify(name).slice(0, 120);
    const phrases = [
      ...NEEDS.filter((n) => n.services.includes(name)).map((n) => n.title),
      ...CONFLICT_CHOICES.filter((c) => c.service === slug).map((c) => `${c.title} ${c.help}`),
    ];
    return { slug, name, summary: RESUMENES[slug], category, area, phrases, pricingType: "custom", priceConfirmed: false, from: null, currency: "GTQ" };
  });
const search = createSearch(items);
const slugs = (q: string) => search(q).map((r) => r.slug);

describe("buscador de servicios", () => {
  it("cada servicio aparece primero al escribir su nombre, sin tildes", () => {
    for (const s of items) expect(slugs(normalize(s.name))[0], s.name).toBe(s.slug);
  });

  it.each([
    ["poder", "mandato-especial"],
    ["alquilar mi casa", "contrato-de-arrendamiento-local-oficina-o-vivienda"],
    ["quiero abrir una empresa", "constitucion-de-sociedad-anonima"],
    ["S.A.", "constitucion-de-sociedad-anonima"],
    ["me deben dinero", "cobro-extrajudicial"],
    ["vender mi carro", "compraventa-de-vehiculo"],
    ["comprar un terreno", "compraventa-de-inmueble"],
    ["NDA", "acuerdo-de-confidencialidad"],
    ["registrar mi logo", "registro-de-marca"],
    ["despedir a un empleado", "asesoria-en-terminacion-laboral-y-despidos"],
    ["contratar un empleado", "contrato-individual-de-trabajo"],
    ["multa de la SAT", "litigio-fiscal"],
    ["me demandaron", "litigio-civil"],
    ["me estafaron", "litigio-penal"],
    ["auténtica de firma", "legalizacion-de-firmas-y-actas-notariales-simples"],
    ["inquilino no paga", "desocupacion-de-inmueble-inquilino-que-no-se-quiere-salir"],
    ["herencia", "testamento"],
    ["herencia", "proceso-sucesorio-extrajudicial-intestado-o-testamentario-ante-notario"],
    ["murió mi papá", "proceso-sucesorio-extrajudicial-intestado-o-testamentario-ante-notario"],
    ["separarme de mi esposo", "divorcio-voluntario-mutuo-acuerdo"],
    ["casarme", "matrimonio-civil-ante-notario"],
    ["unión libre", "declaracion-de-union-de-hecho-ante-notario"],
    ["manutención", "pension-alimenticia-convenio-o-demanda"],
    ["viajar con mi hijo", "autorizacion-notarial-para-salida-del-pais-de-menores"],
    ["visa", "permiso-de-trabajo-para-extranjeros-mintrab-y-residencia-migracion"],
    ["mi partida tiene un error", "rectificacion-de-partida-o-asiento-en-renap"],
    ["dos nombres distintos", "identificacion-de-persona-o-de-tercero-jurisdiccion-voluntaria-notarial"],
    ["terreno sin escritura", "titulacion-supletoria"],
    ["condominio", "regimen-de-propiedad-horizontal-condominios-y-edificios"],
    ["guatecompras", "inscripcion-como-proveedor-del-estado-rgae"],
    ["restaurante permiso salud", "registro-sanitario-o-licencia-sanitaria-mspas"],
    ["reclamo de un producto defectuoso", "queja-ante-diaco-defensa-del-consumidor"],
    ["fundación", "constitucion-de-asociacion-civil-ong-o-fundacion"],
    ["beneficiario final", "cumplimiento-del-decreto-15-2026-administradores-gerentes-y-beneficiario-final"],
  ])("%s → %s", (q, slug) => {
    expect(slugs(q).slice(0, 3)).toContain(slug);
  });

  it("encuentra mientras se escribe y con un error de dedo", () => {
    expect(slugs("pagar")).toContain("pagare");
    expect(slugs("arrendamineto")[0]).toBe("contrato-de-arrendamiento-local-oficina-o-vivienda");
    expect(slugs("alqui")).toContain("contrato-de-arrendamiento-local-oficina-o-vivienda");
  });

  it("no inventa resultados", () => {
    for (const q of ["", "   ", "quiero", "xyzqw", "homicidio"]) expect(slugs(q), q).toEqual([]);
  });

  it("los sinónimos llevan a palabras que existen en el catálogo", () => {
    const muertos = SINONIMOS.filter(({ busca }) => !busca.some((b) => search(b).length));
    expect(muertos).toEqual([]);
  });
});
