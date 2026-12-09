import { describe, expect, it } from "vitest";
import { conflictGate } from "./conflict-gate";

describe("conflictGate", () => {
  it("no aplica fuera de litigio", () => {
    expect(conflictGate({ isLitigation: false, to: "en_proceso", latestResult: null })).toBeNull();
  });
  it("permite revisar, rechazar o cancelar sin revisión", () => {
    for (const to of ["en_revision", "rechazada", "cancelada"] as const)
      expect(conflictGate({ isLitigation: true, to, latestResult: null })).toBeNull();
  });
  it("bloquea avanzar sin revisión", () => {
    expect(conflictGate({ isLitigation: true, to: "cotizada", latestResult: null })).toMatch(/revisión de conflictos/);
  });
  it("bloquea si hay posible conflicto", () => {
    expect(conflictGate({ isLitigation: true, to: "aceptada", latestResult: "posible_conflicto" })).not.toBeNull();
  });
  it("permite con revisión sin conflicto", () => {
    expect(conflictGate({ isLitigation: true, to: "en_proceso", latestResult: "sin_conflicto" })).toBeNull();
  });
});
