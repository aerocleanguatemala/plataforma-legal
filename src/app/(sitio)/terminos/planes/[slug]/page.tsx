import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LegalDocPage } from "@/components/legal-doc";
import { LEGAL_DRAFT } from "@/lib/legal/documentos";
import { hasPlanTerms, planTerms } from "@/lib/legal/planes";
import { getPlan } from "@/lib/subscriptions/data";

export const metadata: Metadata = { title: "Términos del plan", robots: LEGAL_DRAFT ? { index: false } : undefined };

export default function Page(props: PageProps<"/terminos/planes/[slug]">) {
  return (
    <Suspense fallback={<p className="mx-auto max-w-5xl px-5 py-14 text-ink-soft">Cargando…</p>}>
      <PlanTerms {...props} />
    </Suspense>
  );
}

async function PlanTerms({ params }: PageProps<"/terminos/planes/[slug]">) {
  const { slug } = await params;
  const plan = await getPlan({ slug });
  if (!plan || !plan.active || !hasPlanTerms(plan.slug)) notFound();
  const doc = planTerms({ ...plan, slug: plan.slug }, plan.allowances);
  return <LegalDocPage doc={doc} other={{ href: "/terminos", label: "Términos y condiciones generales", article: "los" }} />;
}
