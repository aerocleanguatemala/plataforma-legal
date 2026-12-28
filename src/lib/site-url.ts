/**
 * Dirección pública del sitio, para enlaces en correos y para la autenticación.
 * Orden: APP_URL, BETTER_AUTH_URL, y en Vercel la dirección que asigna la plataforma.
 */
export function siteUrl() {
  const explicit = process.env.APP_URL ?? process.env.BETTER_AUTH_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercelHost =
    process.env.VERCEL_ENV === "production" ? process.env.VERCEL_PROJECT_PRODUCTION_URL : process.env.VERCEL_BRANCH_URL ?? process.env.VERCEL_URL;
  if (vercelHost) return `https://${vercelHost}`;
  return "http://localhost:3000";
}

/** Direcciones de Vercel desde donde se aceptan formularios de ingreso (la de rama y la de cada despliegue). */
export function vercelOrigins() {
  return [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]
    .filter((h): h is string => !!h)
    .map((h) => `https://${h}`);
}
