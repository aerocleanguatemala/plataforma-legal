import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  poweredByHeader: false,
  async headers() {
    // Cabeceras de seguridad para todas las páginas. La política de contenido (CSP) completa queda
    // para cuando se defina el hosting, porque depende de los dominios finales.
    const base = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
    ];
    if (process.env.NODE_ENV === "production") {
      base.push({ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" });
    }
    return [
      { source: "/:path*", headers: base },
      // El enlace de restablecer lleva el token en la dirección: que no se filtre a otros sitios.
      { source: "/restablecer", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
    ];
  },
  partialPrefetching: true,
  experimental: {
    // Carga de documentos (máx. 10 MB por archivo, ver src/lib/storage.ts)
    serverActions: { bodySizeLimit: "11mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
