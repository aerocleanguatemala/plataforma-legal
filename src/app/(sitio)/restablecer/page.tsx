import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/password-forms";

export const metadata: Metadata = { title: "Elige una contraseña nueva", robots: { index: false }, referrer: "no-referrer" };

export default function Page({ searchParams }: PageProps<"/restablecer">) {
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Elige una contraseña nueva</h1>
      <div className="mt-8">
        <Suspense>
          <Content searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function Content({ searchParams }: { searchParams: PageProps<"/restablecer">["searchParams"] }) {
  const sp = await searchParams;
  const token = typeof sp.token === "string" ? sp.token : "";
  if (!token || sp.error) {
    return (
      <div className="space-y-4">
        <p className="rounded-xl bg-amber-50 p-4 text-amber-900">Este enlace no es válido o ya venció.</p>
        <Link href="/recuperar" className="font-medium text-brand">Pedir un enlace nuevo</Link>
      </div>
    );
  }
  return <ResetPasswordForm token={token} />;
}
