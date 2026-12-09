import type { RequestStatus } from "./status";

/**
 * Regla provisional (pendiente de validación de la firma): en asuntos de litigio no se puede
 * enviar propuesta, aceptar ni iniciar el trabajo sin una revisión de conflictos concluida
 * como "sin conflicto". Rechazar o cancelar siempre se permite.
 */
export const GATED_STATUSES: RequestStatus[] = ["cotizada", "aceptada", "en_proceso", "completada"];

export type ConflictResult = "sin_conflicto" | "posible_conflicto" | "conflicto";

export function conflictGate(opts: {
  isLitigation: boolean;
  to: RequestStatus;
  latestResult: ConflictResult | null;
}): string | null {
  if (!opts.isLitigation || !GATED_STATUSES.includes(opts.to)) return null;
  if (opts.latestResult === null) return "Antes de avanzar, registra la revisión de conflictos de interés.";
  if (opts.latestResult !== "sin_conflicto")
    return "La última revisión de conflictos no concluyó “sin conflicto”. Resuélvela antes de avanzar.";
  return null;
}
