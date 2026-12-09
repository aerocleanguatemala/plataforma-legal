import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { TwoFactorSetup } from "@/components/two-factor-setup";
import { ChangePasswordForm } from "@/components/password-forms";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Seguridad de tu cuenta", robots: { index: false } };

export default function Page({ searchParams }: PageProps<"/cuenta/seguridad">) {
  return (
    <div className="mx-auto max-w-2xl px-5 py-14">
      <Link href="/portal" className="text-sm font-medium text-brand">← Mi cuenta</Link>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">Seguridad de tu cuenta</h1>
      <section className="mt-8">
        <h2 className="text-xl font-semibold">Verificación en dos pasos</h2>
        <Suspense fallback={<p className="mt-4 text-ink-soft">Cargando…</p>}>
          <Content searchParams={searchParams} />
        </Suspense>
      </section>
      <section className="mt-12 border-t border-line pt-8">
        <h2 className="text-xl font-semibold">Cambiar contraseña</h2>
        <div className="mt-5 max-w-md">
          <Suspense>
            <ChangeSection />
          </Suspense>
        </div>
      </section>
    </div>
  );
}

async function Content({ searchParams }: { searchParams: PageProps<"/cuenta/seguridad">["searchParams"] }) {
  const sp = await searchParams;
  const user = (await requireUser("/cuenta/seguridad")) as { twoFactorEnabled?: boolean | null };
  const rawNext = sp.next;
  const next = typeof rawNext === "string" && rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/portal";

  if (user.twoFactorEnabled) {
    // Recién activada y veníamos de otra página (p. ej. el panel): continuar allá.
    if (typeof rawNext === "string" && next !== "/portal") redirect(next);
    return (
      <p className="mt-4 rounded-xl bg-emerald-50 p-4 text-emerald-900">
        Ya está activada. Cada vez que ingreses te pediremos el código de tu app autenticadora.
      </p>
    );
  }
  return (
    <>
      {sp.obligatorio === "1" ? (
        <p className="mt-4 rounded-xl bg-amber-50 p-4 text-amber-900">
          Para entrar al panel de la firma necesitas activar la verificación en dos pasos. Protege los datos de los clientes
          aunque alguien conozca tu contraseña.
        </p>
      ) : (
        <p className="mt-2 text-ink-soft">Además de tu contraseña, te pediremos un código de tu teléfono al ingresar.</p>
      )}
      <div className="mt-8">
        <TwoFactorSetup next={next} />
      </div>
    </>
  );
}

async function ChangeSection() {
  await requireUser("/cuenta/seguridad");
  return <ChangePasswordForm />;
}
