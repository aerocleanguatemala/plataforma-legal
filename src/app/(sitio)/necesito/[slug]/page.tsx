import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getNeed, getNeedSlugs } from "@/lib/catalog";
import { ServiceCard } from "@/components/service-card";

export async function generateStaticParams() {
  return (await getNeedSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/necesito/[slug]">): Promise<Metadata> {
  const need = await getNeed((await params).slug);
  return need ? { title: need.title, description: need.description } : {};
}

export default function NeedPage({ params }: PageProps<"/necesito/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-5 py-10 text-ink-soft">Cargando…</div>}>
      <NeedDetail params={params} />
    </Suspense>
  );
}

async function NeedDetail({ params }: { params: PageProps<"/necesito/[slug]">["params"] }) {
  const need = await getNeed((await params).slug);
  if (!need) notFound();
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Link href="/#necesito" className="text-sm text-ink-soft hover:text-ink">← ¿Qué necesitas?</Link>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{need.title}</h1>
      <p className="mt-3 max-w-2xl text-lg text-ink-soft">{need.description}</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {need.services.map((s) => (
          <ServiceCard key={s.slug} {...s} />
        ))}
      </div>
      {need.extras.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-semibold tracking-tight">También te puede servir</h2>
          <p className="mt-1 text-sm text-ink-soft">Servicios adicionales que puedes pedir junto con lo anterior o después.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {need.extras.map((s) => (
              <ServiceCard key={s.slug} {...s} />
            ))}
          </div>
        </section>
      )}
      <div className="mt-10 rounded-2xl bg-paper p-6 text-sm">
        <p className="font-medium">¿No sabes cuál elegir?</p>
        <p className="mt-1 text-ink-soft">
          Pide una consulta y un abogado te orienta.{" "}
          <Link href="/servicios/consulta-legal-por-hora" className="font-medium text-brand">Solicitar consulta →</Link>
        </p>
      </div>
    </div>
  );
}
