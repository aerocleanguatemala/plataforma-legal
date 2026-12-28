import "server-only";
import { notFound, redirect } from "next/navigation";
import { getSession } from "./session";

/** Roles del personal de la firma. "user" es cliente. */
export const STAFF_ROLES = ["admin", "abogado"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];
export const ROLE_LABELS: Record<StaffRole | "user", string> = {
  admin: "Administrador",
  abogado: "Abogado",
  user: "Cliente",
};

export type Staff = { id: string; name: string; email: string; role: StaffRole };

export function isStaffRole(role: unknown): role is StaffRole {
  return typeof role === "string" && (STAFF_ROLES as readonly string[]).includes(role);
}

/** Etiqueta para bitácoras: "firma:<correo>". */
export const actorOf = (s: Staff) => `firma:${s.email}`;

type Check = { ok: true; staff: Staff } | { ok: false; reason: "sin_sesion" | "no_staff" | "sin_2fa" | "no_admin" };

async function check(adminOnly: boolean): Promise<Check> {
  const session = await getSession();
  if (!session) return { ok: false, reason: "sin_sesion" };
  const u = session.user as typeof session.user & { role?: string | null; twoFactorEnabled?: boolean | null; banned?: boolean | null };
  if (u.banned || !isStaffRole(u.role)) return { ok: false, reason: "no_staff" };
  if (!u.twoFactorEnabled) return { ok: false, reason: "sin_2fa" };
  if (adminOnly && u.role !== "admin") return { ok: false, reason: "no_admin" };
  return { ok: true, staff: { id: u.id, name: u.name, email: u.email, role: u.role } };
}

/**
 * Para páginas del panel. Sin sesión → ingresar; sin rol de firma → 404 (no revela que existe);
 * sin verificación en dos pasos → la configura antes de entrar.
 */
export async function requireStaff(next = "/admin", opts: { adminOnly?: boolean } = {}): Promise<Staff> {
  const r = await check(!!opts.adminOnly);
  if (r.ok) return r.staff;
  if (r.reason === "sin_sesion") redirect(`/ingresar?next=${encodeURIComponent(next)}`);
  if (r.reason === "sin_2fa") redirect(`/cuenta/seguridad?obligatorio=1&next=${encodeURIComponent(next)}`);
  notFound();
}

/** Para Server Actions y rutas: lanza error en vez de redirigir. */
export async function requireStaffAction(opts: { adminOnly?: boolean } = {}): Promise<Staff> {
  const r = await check(!!opts.adminOnly);
  if (!r.ok) throw new Error("No autorizado");
  return r.staff;
}

/** Para rutas (descargas): null si no autorizado. */
export async function getStaff(): Promise<Staff | null> {
  const r = await check(false);
  return r.ok ? r.staff : null;
}
