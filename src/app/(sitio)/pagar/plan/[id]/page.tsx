import { PlanGastosAviso } from "@/components/plan-aviso";
import { PlanCancelacionAviso } from "@/components/plan-cancelacion";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { paymentInfoForSubscription, providerFor } from "@/lib/payments";
import { formatMoney } from "@/lib/quote/engine";
import { requireUser } from "@/lib/session";
import { PaymentSummary, CardLogos } from "@/components/payment-summary";
import { PayButton } from "@/components/pay-button";
import { payPlan } from "../../actions";
import { planTermsHref } from "@/lib/subscriptions/terms-link";

export const metadata: Metadata = { title: "Pagar plan", robots: { index: false } };

export default function Page(props: PageProps<"/pagar/plan/[id]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-xl px-5 py-16 text-ink-soft">Cargando…</div>}>
      <Pay {...props} />
    </Suspense>
  );
}

async function Pay({ params, searchParams }: PageProps<"/pagar/plan/[id]">) {
  const { id } = await params;
  const user = await requireUser(`/pagar/plan/${id}`);
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const sp = await searchParams;
  const info = await paymentInfoForSubscription(id);
  if (!info || info.subscription.userId !== user.id) notFound();
  const provider = providerFor();

  return (
    <div className="mx-auto max-w-xl px-5 py-12">
      <p className="text-sm text-ink-soft">Plan mensual</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">{info.plan.name}</h1>
      {sp.cancelado === "1" && (
        <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          No se completó el pago. No se hizo ningún cobro; puedes intentarlo de nuevo.
        </p>
      )}
      {info.paid || info.subscription.status === "activa" ? (
        <div className="mt-6 rounded-2xl bg-emerald-50 p-5 text-sm text-emerald-900 ring-1 ring-emerald-200">
          <p className="font-semibold">Tu plan está activo</p>
          <Link href="/portal/plan" className="mt-2 inline-block font-medium underline">Ver mi plan →</Link>
        </div>
      ) : info.due ? (
        <div className="mt-6 space-y-5">
          <p className="text-ink-soft">
            Pagas el primer mes ahora y tu plan se activa de inmediato. Después se cobra el mismo monto cada mes a la misma tarjeta. Para cancelar se avisa con por lo menos 2 meses de anticipación y esas mensualidades se cobran (en Arranque, además, mínimo 3 meses). El pago anual no tiene devolución.{" "}
            <Link href={planTermsHref(info.plan.slug)} className="font-medium text-brand underline">Términos y condiciones del plan {info.plan.name}</Link>.
          </p>
          <PlanGastosAviso />
          <PlanCancelacionAviso />
          <PaymentSummary lines={info.due.breakdown} total={info.due.amountCents} currency="GTQ" />
          <PayButton action={payPlan} hidden={{ subscriptionId: id }} plan={{ slug: info.plan.slug, name: info.plan.name }} label={`Pagar ${formatMoney(info.due.amountCents, "GTQ")} y activar`} />
          <CardLogos />
          <p className={`text-center text-xs ${provider.name === "prueba" ? "font-medium text-amber-800" : "text-ink-soft"}`}>{provider.label}</p>
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-line p-5 text-sm">
          <p className="font-medium">Este plan todavía no tiene precio publicado</p>
          <p className="mt-1 text-ink-soft">La firma te contactará para acordar el cobro y activarlo.</p>
          <Link href="/portal/plan" className="mt-3 inline-block font-medium text-brand">Ver mi plan →</Link>
        </div>
      )}
    </div>
  );
}
