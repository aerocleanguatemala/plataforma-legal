# Nueva Firma — Plataforma de servicios legales

Plataforma para cotizar, solicitar y dar seguimiento a servicios legales (Guatemala primero, preparada para LatAm).

## Entrega 1 (actual)
- Catálogo público de servicios por categoría.
- Motor de cotización configurable por datos: precio fijo, variable por criterios o personalizado.
  Separa honorarios, tasas, gastos notariales, impuestos del documento y costos de terceros, y calcula IVA solo sobre líneas gravadas.
- Formulario de solicitud: el servidor recalcula el precio y guarda una copia de la cotización y de la configuración vigente.
- Página de confirmación con código de seguimiento (sin datos personales).
- Panel interno `/admin` (acceso provisional con usuario y contraseña) para ver solicitudes y cambiar su estado, con bitácora de auditoría.

**Todos los servicios y precios cargados son de ejemplo** (`is_draft = true`) hasta que el fundador los valide.

## Stack
Next.js 16 (App Router, TypeScript) · Tailwind CSS 4 · PostgreSQL · Drizzle ORM · Zod · Vitest.

## Correr en local
```bash
cp .env.example .env.local        # ajustar DATABASE_URL y ADMIN_PASSWORD (mín. 12 caracteres)
npm install
npx drizzle-kit migrate           # crea tablas
npx tsx src/db/seed.ts            # carga servicios de ejemplo (borra datos existentes)
npm run dev                       # http://localhost:3000
npx vitest run                    # pruebas del motor de cotización
```

## Estructura
- `src/lib/quote/` motor de cotización (función pura, compartida entre navegador y servidor) y sus pruebas.
- `src/db/` esquema, conexión y datos de ejemplo. Migraciones en `drizzle/`.
- `src/app/` páginas: `/`, `/servicios`, `/servicios/[slug]`, `/solicitud/[codigo]`, `/admin`.
