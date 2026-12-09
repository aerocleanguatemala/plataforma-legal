import type { Metadata } from "next";

export const metadata: Metadata = { title: "Política de privacidad", robots: { index: false } };

/** Página provisional: el texto lo redacta y aprueba la firma (Pablo). No inventar contenido legal aquí. */
export default function Page() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-14">
      <h1 className="text-3xl font-semibold tracking-tight">Política de privacidad</h1>
      <p className="mt-6 rounded-xl border border-dashed border-line bg-paper p-5 text-ink-soft">
        Estamos preparando este documento. Aquí se publicarán cómo tratamos tus datos personales y los documentos que compartes con nosotros. Si tienes una duda mientras tanto,
        escríbenos desde tu portal.
      </p>
    </div>
  );
}
