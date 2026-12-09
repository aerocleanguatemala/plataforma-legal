import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Crea tu cuenta", robots: { index: false } };

export default function Page({ searchParams }: PageProps<"/registro">) {
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Crea tu cuenta</h1>
      <p className="mt-2 text-ink-soft">Para dar seguimiento a tus trámites y compartir documentos de forma segura.</p>
      <div className="mt-8">
        <Suspense>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function Form({ searchParams }: { searchParams: PageProps<"/registro">["searchParams"] }) {
  const raw = (await searchParams).next;
  const next = typeof raw === "string" && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/portal";
  return <AuthForm mode="registro" next={next} />;
}
