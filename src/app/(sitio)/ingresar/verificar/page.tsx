import type { Metadata } from "next";
import { Suspense } from "react";
import { SecondFactorForm } from "@/components/second-factor-form";

export const metadata: Metadata = { title: "Verificación en dos pasos", robots: { index: false } };

export default function Page({ searchParams }: PageProps<"/ingresar/verificar">) {
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Verificación en dos pasos</h1>
      <p className="mt-2 text-ink-soft">Abre tu app autenticadora y escribe el código de 6 dígitos.</p>
      <div className="mt-8">
        <Suspense>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function Form({ searchParams }: { searchParams: PageProps<"/ingresar/verificar">["searchParams"] }) {
  const raw = (await searchParams).next;
  const next = typeof raw === "string" && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/portal";
  return <SecondFactorForm next={next} />;
}
