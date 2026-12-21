import { describe, expect, it, vi } from "vitest";

vi.mock("@/db", () => ({}));
vi.mock("@/lib/email/send", () => ({}));
vi.mock("@/lib/payments/providers", () => ({}));

const { cancellationPlan, pendingCharges } = await import("./cancel");

// Fechas en hora de Guatemala (UTC−6).
const d = (s: string) => new Date(`${s}T12:00:00-06:00`);
const day = (x: Date) => x.toLocaleDateString("en-CA", { timeZone: "America/Guatemala" });

describe("cancelación de planes", () => {
  it("plan solicitado y sin pagar: al momento", () => {
    expect(cancellationPlan({ status: "solicitada", startedAt: null, planHasLitigation: false, litigationWorked: false })).toEqual({ kind: "inmediata" });
  });
  it("Arranque en el mes 1: corre hasta el final del mes 3", () => {
    const r = cancellationPlan({ status: "activa", startedAt: d("2027-01-10"), planHasLitigation: false, litigationWorked: false, now: d("2027-01-20") });
    expect(r.kind).toBe("programada");
    if (r.kind === "programada") {
      expect(day(r.endsAt)).toBe("2027-04-10");
      expect(r.minimo).toBe(true);
      expect(r.pendientes).toBe(2);
    }
  });
  it("Arranque en el mes 5: al final del mes pagado", () => {
    const r = cancellationPlan({ status: "activa", startedAt: d("2027-01-10"), planHasLitigation: false, litigationWorked: false, now: d("2027-05-20") });
    expect(r.kind === "programada" && day(r.endsAt)).toBe("2027-06-10");
  });
  it("Pyme sin litigio trabajado: al final del mes pagado, aunque no lleve 12 meses", () => {
    const r = cancellationPlan({ status: "activa", startedAt: d("2027-01-10"), planHasLitigation: true, litigationWorked: false, now: d("2027-02-15") });
    expect(r.kind === "programada" && day(r.endsAt)).toBe("2027-03-10");
  });
  it("Pyme con litigio trabajado antes de 12 meses: revisión de la firma", () => {
    expect(cancellationPlan({ status: "activa", startedAt: d("2027-01-10"), planHasLitigation: true, litigationWorked: true, now: d("2027-06-15") }).kind).toBe("revision");
  });
  it("Pyme con litigio trabajado después de 12 meses: al final del mes pagado", () => {
    expect(cancellationPlan({ status: "activa", startedAt: d("2027-01-10"), planHasLitigation: true, litigationWorked: true, now: d("2028-02-15") }).kind).toBe("programada");
  });
  it("cuenta las mensualidades que faltan hasta la fecha de fin", () => {
    expect(pendingCharges(d("2027-01-10"), new Date("2027-04-10T06:00:00Z"), d("2027-01-20"))).toBe(2);
    expect(pendingCharges(d("2027-01-10"), new Date("2027-02-10T06:00:00Z"), d("2027-01-20"))).toBe(0);
  });
});
