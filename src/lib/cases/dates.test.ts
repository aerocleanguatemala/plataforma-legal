import { describe, expect, it } from "vitest";
import { bucketOf, localDate, localTime, parseDue } from "./dates";

const gt = (s: string) => new Date(`${s}-06:00`);

describe("parseDue", () => {
  it("fecha y hora en Guatemala", () => {
    const r = parseDue("2026-12-15", "09:30")!;
    expect(r.allDay).toBe(false);
    expect(r.dueAt.toISOString()).toBe("2026-12-15T15:30:00.000Z");
    expect(localTime(r.dueAt)).toBe("09:30");
  });
  it("sin hora vence al final del día", () => {
    const r = parseDue("2026-12-15", "")!;
    expect(r.allDay).toBe(true);
    expect(localDate(r.dueAt)).toBe("2026-12-15");
    expect(localTime(r.dueAt)).toBe("23:59");
  });
  it("rechaza fechas u horas inválidas", () => {
    expect(parseDue("2026-02-31", "")).toBeNull();
    expect(parseDue("15/12/2026", "")).toBeNull();
    expect(parseDue("2026-12-15", "25:00")).toBeNull();
  });
});

describe("bucketOf", () => {
  const now = gt("2026-12-08T22:00:00");
  it("agrupa por día calendario de Guatemala", () => {
    expect(bucketOf(gt("2026-12-08T23:59:00"), now)).toBe("hoy");
    expect(bucketOf(gt("2026-12-09T00:30:00"), now)).toBe("manana");
    expect(bucketOf(gt("2026-12-15T10:00:00"), now)).toBe("semana");
    expect(bucketOf(gt("2026-12-16T10:00:00"), now)).toBe("despues");
  });
  it("lo que ya pasó está vencido, aunque sea de hoy", () => {
    expect(bucketOf(gt("2026-12-08T09:00:00"), now)).toBe("vencido");
    expect(bucketOf(gt("2026-12-01T23:59:00"), now)).toBe("vencido");
  });
  it("cerca de medianoche UTC no se corre de día", () => {
    // 19:00 en Guatemala = 01:00 UTC del día siguiente
    expect(bucketOf(gt("2026-12-09T19:00:00"), gt("2026-12-09T08:00:00"))).toBe("hoy");
  });
});
