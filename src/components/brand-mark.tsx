/**
 * Isotipo provisional de ARCO: un arco que, con su travesaño, también se lee como una "A".
 * El arco une dos extremos (de la A a la Z) y cubre lo que queda debajo.
 */
export function ArcoMark({ className = "h-7 w-7", stroke = 2.4 }: { className?: string; stroke?: number }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" aria-hidden="true">
      <path d="M6 28V15a10 10 0 0 1 20 0v13" />
      <path d="M6 20h20" />
    </svg>
  );
}
