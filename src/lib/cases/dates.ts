/** Fechas de audiencias y plazos en hora de Guatemala (UTC−6, sin horario de verano). */
const OFFSET_MS = 6 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

/** "2026-12-15" + "09:30" → instante. Sin hora: vence a las 23:59 de ese día. */
export function parseDue(date: string, time: string): { dueAt: Date; allDay: boolean } | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const d = new Date(`${date}T${time || "23:59"}:00-06:00`);
  if (Number.isNaN(d.getTime())) return null;
  // Rechaza fechas que no existen (p. ej. 2026-02-31 → 3 de marzo)
  if (localDate(d) !== date) return null;
  return { dueAt: d, allDay: !time };
}

/** "YYYY-MM-DD" del instante en Guatemala. */
export function localDate(d: Date): string {
  return new Date(d.getTime() - OFFSET_MS).toISOString().slice(0, 10);
}

export function localTime(d: Date): string {
  return new Date(d.getTime() - OFFSET_MS).toISOString().slice(11, 16);
}

export type Bucket = "vencido" | "hoy" | "manana" | "semana" | "despues";

/** Agrupa un vencimiento según días calendario en Guatemala. Un plazo de "todo el día" de hoy no está vencido hasta que acaba el día. */
export function bucketOf(dueAt: Date, now: Date = new Date()): Bucket {
  if (dueAt.getTime() < now.getTime()) return "vencido";
  const days = Math.round((Date.parse(localDate(dueAt)) - Date.parse(localDate(now))) / DAY);
  if (days <= 0) return "hoy";
  if (days === 1) return "manana";
  if (days <= 7) return "semana";
  return "despues";
}

export const BUCKET_LABELS: Record<Bucket, string> = {
  vencido: "Vencidos sin cumplir",
  hoy: "Hoy",
  manana: "Mañana",
  semana: "Próximos 7 días",
  despues: "Más adelante",
};
