/**
 * Acceso provisional al panel interno con usuario y contraseña (HTTP Basic sobre HTTPS).
 * Se reemplazará por cuentas individuales con roles y 2FA en la entrega de autenticación.
 */
function safeEqual(a: string, b: string) {
  const len = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < len; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

/** Devuelve el usuario si la cabecera Authorization es válida; si no, null. */
export function checkAdminAuth(header: string | null): string | null {
  const user = process.env.ADMIN_USER;
  const pass = process.env.ADMIN_PASSWORD;
  if (!user || !pass || pass.length < 12) return null; // sin credenciales configuradas: acceso cerrado
  if (!header?.startsWith("Basic ")) return null;
  let decoded: string;
  try {
    decoded = atob(header.slice(6));
  } catch {
    return null;
  }
  const i = decoded.indexOf(":");
  if (i < 0) return null;
  const u = decoded.slice(0, i);
  const p = decoded.slice(i + 1);
  const ok = safeEqual(u, user) && safeEqual(p, pass);
  return ok ? u : null;
}
