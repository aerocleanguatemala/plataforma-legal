import { localTime } from "./dates";

export const KIND_LABELS = { audiencia: "Audiencia", plazo: "Plazo", diligencia: "Diligencia", otro: "Otro" } as const;

export function formatDue(d: { dueAt: Date; allDay: boolean }) {
  const date = d.dueAt.toLocaleDateString("es-GT", { timeZone: "America/Guatemala", weekday: "short", day: "numeric", month: "short", year: "numeric" });
  return d.allDay ? date : `${date}, ${localTime(d.dueAt)}`;
}
