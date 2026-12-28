/** Compromisos que se muestran al cliente: confidencialidad y tiempo de respuesta. */
export function TrustNote({ className = "", dark = false }: { className?: string; dark?: boolean }) {
  return (
    <ul className={`flex flex-wrap gap-x-6 gap-y-2 ${dark ? "text-white/80" : "text-ink-soft"} ${className}`}>
      <li className="flex items-center gap-2">
        <svg viewBox="0 0 24 24" className={`h-4 w-4 shrink-0 ${dark ? "text-gold" : "text-brand"}`} fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
        Todo lo que nos cuentas es confidencial.
      </li>
      <li className="flex items-center gap-2">
        <svg viewBox="0 0 24 24" className={`h-4 w-4 shrink-0 ${dark ? "text-gold" : "text-brand"}`} fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
        Un abogado se pondrá en contacto contigo en menos de 24 horas.
      </li>
    </ul>
  );
}
