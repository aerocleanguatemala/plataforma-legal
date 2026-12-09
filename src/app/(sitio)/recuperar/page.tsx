import type { Metadata } from "next";
import { RequestResetForm } from "@/components/password-forms";

export const metadata: Metadata = { title: "Recupera tu contraseña", robots: { index: false } };

export default function Page() {
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">¿Olvidaste tu contraseña?</h1>
      <p className="mt-2 text-ink-soft">Escribe tu correo y te mandamos un enlace para elegir una nueva.</p>
      <div className="mt-8">
        <RequestResetForm />
      </div>
    </div>
  );
}
