import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <p className="text-sm font-medium text-brand">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">No encontramos esta página</h1>
      <p className="mt-3 text-ink-soft">Puede que el enlace haya cambiado o que no tengas acceso a este contenido.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/" className="rounded-xl bg-ink px-5 py-2.5 font-medium text-white">Ir al inicio</Link>
        <Link href="/servicios" className="rounded-xl border border-line px-5 py-2.5 font-medium">Ver servicios</Link>
      </div>
    </div>
  );
}
