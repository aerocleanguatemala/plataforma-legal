export const STATUS_LABELS = {
  nueva: "Recibida",
  en_revision: "En revisión",
  cotizada: "Propuesta enviada",
  aceptada: "Aceptada",
  en_proceso: "En proceso",
  completada: "Completada",
  rechazada: "No aceptada",
  cancelada: "Cancelada",
} as const;
export type RequestStatus = keyof typeof STATUS_LABELS;
export const STATUSES = Object.keys(STATUS_LABELS) as RequestStatus[];
