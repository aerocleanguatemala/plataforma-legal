import { describe, expect, it } from "vitest";
import { compareNames, findConflicts, splitNames, type KnownParty } from "./conflicts";

const party = (name: string, role: KnownParty["role"], ref = "NF-1"): KnownParty => ({
  requestId: ref, reference: ref, serviceName: "Juicio", status: "nueva", role, name,
});

describe("compareNames", () => {
  it("ignora tildes, mayúsculas y forma societaria", () => {
    expect(compareNames("Inversiones Pérez, S.A.", "INVERSIONES PEREZ SOCIEDAD ANONIMA")).toBe("exacta");
  });
  it("detecta nombre parcial de persona", () => {
    expect(compareNames("Juan Pérez", "Juan Carlos Pérez López")).toBe("parcial");
  });
  it("no confunde personas con un solo apellido en común", () => {
    expect(compareNames("Juan López", "María López")).toBeNull();
  });
  it("orden distinto de palabras es exacta", () => {
    expect(compareNames("López García Ana", "Ana López García")).toBe("exacta");
  });
});

describe("splitNames", () => {
  it("separa varias contrapartes", () => {
    expect(splitNames("Empresa Uno S.A., Juan Pérez y María López")).toEqual([
      "Empresa Uno S.A.", "Juan Pérez", "María López",
    ]);
  });
});

describe("findConflicts", () => {
  const parties = [
    party("Constructora Atlas S.A.", "cliente", "NF-A"),
    party("Banco Central de Ejemplo", "contraparte", "NF-B"),
    party("Pedro Ramírez", "cliente", "NF-C"),
  ];
  it("alerta si la nueva contraparte fue cliente", () => {
    const m = findConflicts([{ name: "Constructora Atlas", role: "contraparte" }], parties);
    expect(m).toHaveLength(1);
    expect(m[0]).toMatchObject({ severity: "alta", kind: "exacta", reference: "NF-A" });
  });
  it("alerta si el nuevo cliente fue contraparte", () => {
    const m = findConflicts([{ name: "Banco Central de Ejemplo", role: "cliente" }], parties);
    expect(m[0]).toMatchObject({ severity: "alta", matchedRole: "contraparte" });
  });
  it("un cliente que regresa no es conflicto", () => {
    expect(findConflicts([{ name: "Pedro Ramírez", role: "cliente" }], parties)).toEqual([]);
  });
  it("misma contraparte en otro asunto es informativa", () => {
    const m = findConflicts([{ name: "Banco Central de Ejemplo", role: "contraparte" }], parties);
    expect(m[0].severity).toBe("info");
  });
});

describe("nameKey", () => {
  it("misma empresa escrita distinto da la misma clave", async () => {
    const { nameKey } = await import("./conflicts");
    expect(nameKey("Distribuidora Quetzal, S.A.")).toBe(nameKey("DISTRIBUIDORA QUETZAL SOCIEDAD ANÓNIMA"));
  });
});
