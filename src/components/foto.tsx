/** Foto de fondo que llena a su contenedor (que debe ser `relative`). Usa el recorte vertical en pantallas altas, como el teléfono. */
export function Foto({ name, alt = "", priority = false, vertical = true, className = "" }: { name: string; alt?: string; priority?: boolean; vertical?: boolean; className?: string }) {
  return (
    <picture>
      {vertical && <source media="(max-aspect-ratio: 3/4)" srcSet={`/fotos/${name}-tel.webp`} />}
      {/* Ya vienen en WebP y con recorte propio para teléfono, por eso no usa next/image. */}
      <img
        src={`/fotos/${name}.webp`}
        alt={alt}
        decoding="async"
        {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
        className={`absolute inset-0 h-full w-full object-cover ${className}`}
      />
    </picture>
  );
}
