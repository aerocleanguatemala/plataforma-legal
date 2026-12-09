import "server-only";
import { headers } from "next/headers";
import { checkAdminAuth } from "./admin-auth";

/** Devuelve el usuario administrador o lanza error. Usar en cada Server Action y página del panel. */
export async function requireAdmin() {
  const user = checkAdminAuth((await headers()).get("authorization"));
  if (!user) throw new Error("No autorizado");
  return user;
}
