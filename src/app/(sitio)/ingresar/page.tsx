import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Ingresa a tu cuenta", robots: { index: false } };

export default function Page({ searchParams }: PageProps<"/ingresar">) {
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Ingresa a tu cuenta</h1>
      <p className="mt-2 text-ink-soft">Da seguimiento a tus solicitudes y documentos.</p>
      <div className="mt-8">
        <Suspense>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function Form({ searchParams }: { searchParams: PageProps<"/ingresar">["searchParams"] }) {
  const raw = (await searchParams).next;
  const next = typeof raw === "string" && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/portal";
  return <AuthForm mode="ingresar" next={next} />;
}
