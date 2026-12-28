import { describe, expect, it, vi } from "vitest";

vi.mock("@/db", () => ({}));
vi.mock("@/lib/email/send", () => ({}));
vi.mock("@/lib/payments/providers", () => ({}));

const { cancellationPlan, pendingCharges } = await import("./cancel");

// Fechas en hora de Guatemala (UTC−6).
const d = (s: string) => new Date(`${s}T12:00:00-06:00`);
const day = (x: Date) => x.toLocaleDateString("en-CA", { timeZone: "America/Guatemala" });
const base = { status: "activa", startedAt: d("2027-01-10"), planHasLitigation: true, litigationWorked: false };

describe("cancelación de planes (aviso de 2 meses)", () => {
  it("plan solicitado y sin pagar: al momento", () => {
    expect(cancellationPlan({ ...base, status: "solicitada", startedAt: null })).toEqual({ kind: "inmediata" });
  });
  it("mensual: pide el 20 de enero, el plan corta el 10, termina el 10 de abril con 2 cobros más", () => {
    const r = cancellationPlan({ ...base, now: d("2027-01-20") });
    expect(r.kind === "programada" && [day(r.endsAt), r.pendientes, r.anual, r.revision]).toEqual(["2027-04-10", 2, false, false]);
  });
  it("mensual: pide el 5 de mayo, termina el 10 de julio", () => {
    const r = cancellationPlan({ ...base, now: d("2027-05-05") });
    expect(r.kind === "programada" && day(r.endsAt)).toBe("2027-07-10");
  });
  it("Arranque: la fecha más tardía entre el aviso y el mes 3", () => {
    const r = cancellationPlan({ ...base, planHasLitigation: false, now: d("2027-01-11") });
    expect(r.kind === "programada" && day(r.endsAt)).toBe("2027-04-10");
  });
  it("con litigio trabajado antes de 12 meses: revisión, y el aviso también corre", () => {
    const r = cancellationPlan({ ...base, litigationWorked: true, now: d("2027-06-15") });
    expect(r.kind === "programada" && [r.revision, day(r.endsAt)]).toEqual([true, "2027-09-10"]);
  });
  it("con litigio trabajado después de 12 meses: sin revisión", () => {
    const r = cancellationPlan({ ...base, litigationWorked: true, now: d("2028-02-15") });
    expect(r.kind === "programada" && r.revision).toBe(false);
  });
  it("marca o sociedad usadas antes de 12 meses: revisión del monto por la firma", () => {
    const r = cancellationPlan({ ...base, annualExtrasUsed: true, now: d("2027-04-15") });
    expect(r.kind === "programada" && r.revision).toBe(true);
    const r2 = cancellationPlan({ ...base, annualExtrasUsed: true, now: d("2028-03-15") });
    expect(r2.kind === "programada" && r2.revision).toBe(false);
  });
  it("anual: sin devolución, hasta el final del año pagado, sin cobros", () => {
    const r = cancellationPlan({ ...base, annual: true, now: d("2027-03-01") });
    expect(r.kind === "programada" && [day(r.endsAt), r.pendientes, r.anual]).toEqual(["2028-01-10", 0, true]);
  });
  it("cuenta las mensualidades que faltan hasta la fecha de fin", () => {
    expect(pendingCharges(d("2027-01-10"), new Date("2027-04-10T06:00:00Z"), d("2027-01-20"))).toBe(2);
    expect(pendingCharges(d("2027-01-10"), new Date("2027-02-10T06:00:00Z"), d("2027-01-20"))).toBe(0);
  });
});
