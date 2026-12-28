/**
 * Periodos mensuales de una suscripción, contados desde la fecha de inicio en hora de Guatemala (UTC−6, sin horario de verano).
 * Si el plan empezó el 31, en meses más cortos el periodo empieza el último día del mes.
 */
const OFFSET_MS = 6 * 60 * 60 * 1000;

function local(d: Date) {
  const x = new Date(d.getTime() - OFFSET_MS);
  return { y: x.getUTCFullYear(), m: x.getUTCMonth(), day: x.getUTCDate() };
}

/** Medianoche (hora de Guatemala) del día `anchorDay` del mes indicado, ajustado al último día si no existe. */
function anchorAt(y: number, m: number, anchorDay: number) {
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(anchorDay, last)) + OFFSET_MS);
}

export function currentPeriod(startedAt: Date, now: Date = new Date()): { start: Date; end: Date; number: number } {
  const s = local(startedAt);
  if (now < startedAt) return { start: startedAt, end: anchorAt(s.y, s.m + 1, s.day), number: 1 };
  const n = local(now);
  let months = (n.y - s.y) * 12 + (n.m - s.m);
  if (anchorAt(s.y, s.m + months, s.day) > now) months -= 1;
  const start = months === 0 ? startedAt : anchorAt(s.y, s.m + months, s.day);
  return { start, end: anchorAt(s.y, s.m + months + 1, s.day), number: months + 1 };
}

/** Periodo anual (12 meses desde la fecha de inicio), para créditos como "1 litigio al año". */
export function currentYear(startedAt: Date, now: Date = new Date()): { start: Date; end: Date; number: number } {
  const s = local(startedAt);
  const m = currentPeriod(startedAt, now);
  const years = Math.floor((m.number - 1) / 12);
  const start = years === 0 ? startedAt : anchorAt(s.y, s.m + years * 12, s.day);
  return { start, end: anchorAt(s.y, s.m + (years + 1) * 12, s.day), number: years + 1 };
}

export type AllowancePeriod = "mes" | "año";
export const periodOf = (startedAt: Date, per: AllowancePeriod, now: Date = new Date()) =>
  per === "año" ? currentYear(startedAt, now) : currentPeriod(startedAt, now);

export type AllowanceUse = { id: string; name: string; quantity: number | null; serviceIds: string[]; used: number; period?: AllowancePeriod };

/** Créditos que cubren el servicio y todavía tienen saldo en el periodo. */
export function coveringAllowances(allowances: AllowanceUse[], serviceId: string) {
  return allowances
    .filter((a) => a.serviceIds.includes(serviceId))
    .map((a) => ({ ...a, remaining: a.quantity == null ? null : Math.max(0, a.quantity - a.used) }));
}

export const hasBalance = (a: { remaining: number | null }) => a.remaining == null || a.remaining > 0;
