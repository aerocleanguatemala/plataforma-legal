/** Ícono de línea para cada rubro del catálogo (por slug). Sin dependencias externas. */
const PATHS: Record<string, string[]> = {
  // Edificio de oficinas
  corporativo: ["M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16", "M15 9h4a1 1 0 0 1 1 1v11", "M2 21h20", "M8 8h3", "M8 12h3", "M8 16h3"],
  // Documento con pluma
  "contratos-civiles": ["M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z", "M14 3v5h5", "M8 13h6", "M8 17h3", "m14.5 18.5 4-4 1.5 1.5-4 4H14.5z"],
  // Maletín
  "contratos-mercantiles": ["M3 8a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z", "M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2", "M3 13h18", "M11 13v2h2v-2"],
  // Casa
  inmobiliario: ["M3 11 12 4l9 7", "M5 10v10h14V10", "M10 20v-6h4v6"],
  // Banco (columnas)
  bancario: ["M3 9 12 4l9 5", "M4 9h16", "M6 9v8", "M10 9v8", "M14 9v8", "M18 9v8", "M3 20h18", "M4 17h16"],
  // Sello notarial
  notarial: ["M9 4h6v4a3 3 0 0 1-1 2l-1 1v3", "M11 14v-3l-1-1a3 3 0 0 1-1-2", "M5 14h14a1 1 0 0 1 1 1v3H4v-3a1 1 0 0 1 1-1z", "M6 21h12"],
  // Etiqueta de marca
  "propiedad-intelectual": ["M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z", "M8 8h.01"],
  // Balanza
  litigio: ["M12 4v16", "M7 20h10", "M5 7h14", "M5 7l-3 6a3 3 0 0 0 6 0z", "M19 7l-3 6a3 3 0 0 0 6 0z", "M12 4a1 1 0 1 0 0 .01"],
  // Escudo con palomita
  administrativo: ["M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z", "m9 12 2 2 4-4"],
};
const FALLBACK = ["M12 3v18", "M3 12h18"];

export function RubroIcon({ slug, className = "h-6 w-6" }: { slug: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {(PATHS[slug] ?? FALLBACK).map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
