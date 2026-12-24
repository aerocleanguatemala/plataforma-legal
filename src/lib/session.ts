import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

/**
 * Cabeceras para Better Auth con las cookies vigentes.
 * Cuando una Server Action cambia la sesión (p. ej. al activar la verificación en dos pasos,
 * que reemplaza el token), la página se vuelve a renderizar en la misma petición: headers()
 * aún trae la cookie vieja, pero cookies() ya tiene la nueva.
 */
async function currentHeaders() {
  const h = new Headers(await headers());
  h.set("cookie", (await cookies()).toString());
  return h;
}

export async function getSession() {
  return auth.api.getSession({ headers: await currentHeaders() });
}

/** Para páginas y acciones del portal: exige sesión iniciada. */
export async function requireUser(next = "/portal") {
  const session = await getSession();
  if (!session) redirect(`/ingresar?next=${encodeURIComponent(next)}`);
  return session.user;
}
