import "server-only";
import { eq } from "drizzle-orm";
import { db, serviceRequests } from "@/db";
import type { Staff } from "./staff";

/**
 * Quién ve qué en el panel:
 * - administrador: todas las solicitudes;
 * - abogado: solo las que tiene asignadas (no puede ver ni tocar los casos de otros abogados).
 * Las solicitudes sin asignar solo las ven los administradores, que son quienes asignan.
 */
export function requestScope(staff: Staff) {
  return staff.role === "admin" ? undefined : eq(serviceRequests.assignedTo, staff.id);
}

export function canSee(staff: Staff, assignedTo: string | null) {
  return staff.role === "admin" || (!!assignedTo && assignedTo === staff.id);
}

export async function canAccessRequest(staff: Staff, requestId: string) {
  if (staff.role === "admin") return true;
  const [r] = await db.select({ assignedTo: serviceRequests.assignedTo }).from(serviceRequests).where(eq(serviceRequests.id, requestId)).limit(1);
  return !!r && canSee(staff, r.assignedTo);
}

/** Para Server Actions: corta si el abogado intenta actuar sobre un caso que no es suyo. */
export async function requireRequestAccess(staff: Staff, requestId: string) {
  if (!(await canAccessRequest(staff, requestId))) throw new Error("No autorizado: este caso está asignado a otro abogado.");
}
