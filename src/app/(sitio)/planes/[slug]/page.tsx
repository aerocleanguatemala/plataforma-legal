import { PlanGastosAviso } from "@/components/plan-aviso";
import { PlanCancelacionAviso } from "@/components/plan-cancelacion";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SubscribeForm } from "@/components/subscribe-form";
import { formatMoney } from "@/lib/quote/engine";
import { requireUser } from "@/lib/session";
import { getPlan } from "@/lib/subscriptions/data";
import { planTermsHref } from "@/lib/subscriptions/terms-link";

export const metadata: Metadata = { title: "Pedir un plan", robots: { index: false } };

export default function Page(props: PageProps<"/planes/[slug]">) {
  return (
    <div className="mx-auto max-w-2xl px-5 py-12">
      <Link href="/planes" className="text-sm text-ink-soft hover:text-ink">← Planes</Link>
      <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
        <Subscribe {...props} />
      </Suspense>
    </div>
  );
}

async function Subscribe({ params }: PageProps<"/planes/[slug]">) {
  const { slug } = await params;
  const user = await requireUser(`/planes/${slug}`);
  const plan = await getPlan({ slug });
  if (!plan || !plan.active) notFound();
  return (
    <>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">Plan {plan.name}</h1>
      <p className="mt-2 text-ink-soft">
        {plan.priceMonthly == null ? "Precio por confirmar" : `${formatMoney(plan.priceMonthly, plan.currency)} al mes + IVA`}.{" "}
        Un abogado te contactará para acordar la forma de pago. El plan empieza a contar cuando lo activemos.
      </p>
      <PlanGastosAviso className="mt-4" />
      <PlanCancelacionAviso className="mt-3" />
      <ul className="mt-5 space-y-1 text-sm">
        {plan.allowances.map((a) => <li key={a.id}>• {a.quantity ?? "Sin límite"} {a.period === "año" ? "al año" : "al mes"}: {a.name}</li>)}
        {plan.features.map((f) => <li key={f}>✓ {f}</li>)}
      </ul>
      {plan.restrictions.length > 0 && (
        <div className="mt-4 rounded-xl bg-paper p-3 text-sm text-ink-soft ring-1 ring-line">
          <p className="font-medium text-ink">Aplican restricciones</p>
          <ul className="mt-1 list-inside list-disc space-y-1">
            {plan.restrictions.map((r) => <li key={r}>{r}</li>)}
          </ul>
        </div>
      )}
      <p className="mt-3 text-sm">
        <Link href={planTermsHref(plan.slug)} className="font-medium text-brand underline">Términos y condiciones del plan {plan.name}</Link>
      </p>
      <SubscribeForm planId={plan.id} plan={{ slug: plan.slug, name: plan.name }} name={user.name} email={user.email} />
    </>
  );
}
