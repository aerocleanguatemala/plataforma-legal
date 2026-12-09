import { describe, expect, it } from "vitest";
import { coveringAllowances, currentPeriod, hasBalance } from "./period";

// Fechas en hora de Guatemala (UTC−6)
const gt = (s: string) => new Date(`${s}-06:00`);

describe("currentPeriod", () => {
  it("cuenta meses desde el inicio", () => {
    const p = currentPeriod(gt("2026-01-15T10:00:00"), gt("2026-03-20T08:00:00"));
    expect(p.number).toBe(3);
    expect(p.start.toISOString()).toBe(gt("2026-03-15T00:00:00").toISOString());
    expect(p.end.toISOString()).toBe(gt("2026-04-15T00:00:00").toISOString());
  });
  it("el primer periodo empieza en el momento de activación", () => {
    const start = gt("2026-01-15T10:00:00");
    const p = currentPeriod(start, gt("2026-02-14T23:59:00"));
    expect(p.number).toBe(1);
    expect(p.start).toEqual(start);
  });
  it("cambia de periodo a la medianoche de Guatemala del día de corte", () => {
    const start = gt("2026-01-15T10:00:00");
    expect(currentPeriod(start, gt("2026-02-15T00:00:00")).number).toBe(2);
    expect(currentPeriod(start, gt("2026-02-14T23:59:59")).number).toBe(1);
  });
  it("inicio el 31: en febrero el corte es el último día", () => {
    const start = gt("2026-01-31T09:00:00");
    const p = currentPeriod(start, gt("2026-03-01T12:00:00"));
    expect(p.number).toBe(2);
    expect(p.start.toISOString()).toBe(gt("2026-02-28T00:00:00").toISOString());
    expect(p.end.toISOString()).toBe(gt("2026-03-31T00:00:00").toISOString());
  });
  it("cruza de año", () => {
    expect(currentPeriod(gt("2026-12-10T00:00:00"), gt("2027-01-09T23:00:00")).number).toBe(1);
    expect(currentPeriod(gt("2026-12-10T00:00:00"), gt("2027-01-10T00:00:00")).number).toBe(2);
  });
});

describe("coveringAllowances", () => {
  const list = [
    { id: "a", name: "Contratos", quantity: 2, serviceIds: ["s1", "s2"], used: 2 },
    { id: "b", name: "Consultas", quantity: null, serviceIds: ["s3"], used: 9 },
    { id: "c", name: "Actas", quantity: 3, serviceIds: ["s1"], used: 1 },
  ];
  it("filtra por servicio y calcula saldo", () => {
    const r = coveringAllowances(list, "s1");
    expect(r.map((a) => [a.id, a.remaining])).toEqual([["a", 0], ["c", 2]]);
    expect(r.filter(hasBalance).map((a) => a.id)).toEqual(["c"]);
  });
  it("sin límite siempre tiene saldo", () => {
    expect(hasBalance(coveringAllowances(list, "s3")[0])).toBe(true);
  });
});
