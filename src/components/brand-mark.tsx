/**
 * Isotipo provisional de ARCO: un arco tipo puente, con la forma de un arcoíris sin colores.
 * Une dos extremos (de la A a la Z) y cubre lo que queda debajo.
 */
export function ArcoMark({ className = "h-7 w-7", stroke = 3.4 }: { className?: string; stroke?: number }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth={stroke} aria-hidden="true">
      <path d="M3 25a13 13 0 0 1 26 0" />
    </svg>
  );
}
