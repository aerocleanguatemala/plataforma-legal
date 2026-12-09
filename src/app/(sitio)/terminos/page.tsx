import type { Metadata } from "next";

export const metadata: Metadata = { title: "Términos y condiciones", robots: { index: false } };

/** Página provisional: el texto lo redacta y aprueba la firma (Pablo). No inventar contenido legal aquí. */
export default function Page() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-14">
      <h1 className="text-3xl font-semibold tracking-tight">Términos y condiciones</h1>
      <p className="mt-6 rounded-xl border border-dashed border-line bg-paper p-5 text-ink-soft">
        Estamos preparando este documento. Aquí se publicarán las condiciones de uso de la plataforma, de contratación de servicios y de los planes mensuales. Si tienes una duda mientras tanto,
        escríbenos desde tu portal.
      </p>
    </div>
  );
}
