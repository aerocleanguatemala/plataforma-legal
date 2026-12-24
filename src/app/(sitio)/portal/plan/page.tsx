import { PlanGastosAviso } from "@/components/plan-aviso";
import { PlanCancelacionAviso } from "@/components/plan-cancelacion";
import { ActionForm } from "@/components/action-form";
import { pendingCharges, previewCancellation } from "@/lib/subscriptions/cancel";
import { cancelacionTextos } from "@/lib/email/templates";
import { cancelMyPlan, keepMyPlan } from "./actions";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SubscriptionUsage } from "@/components/subscription-usage";
import { requireUser } from "@/lib/session";
import { onlinePayments, paymentInfoForSubscription } from "@/lib/payments";
import { formatMoney } from "@/lib/quote/engine";
import { getCreditHistory, getOpenSubscriptionForUser } from "@/lib/subscriptions/data";
import { planTermsHref } from "@/lib/subscriptions/terms-link";

export const metadata: Metadata = { title: "Mi plan", robots: { index: false } };

export default function Page(props: PageProps<"/portal/plan">) {
  return (
    <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
      <Plan {...props} />
    </Suspense>
  );
}

async function Plan({ searchParams }: PageProps<"/portal/plan">) {
  const user = await requireUser("/portal/plan");
  const v = await getOpenSubscriptionForUser(user.id);
  const sp = await searchParams;
  if (!v) {
    return (
      <>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">Mi plan</h1>
        <p className="mt-4 rounded-2xl border border-dashed border-line p-10 text-center text-ink-soft">
          No tienes un plan. <Link href="/planes" className="font-medium text-brand">Ver planes</Link>
        </p>
      </>
    );
  }
  const history = v.sub.status === "solicitada" ? [] : await getCreditHistory(v.sub.id);
  const pay = v.sub.status === "solicitada" ? await paymentInfoForSubscription(v.sub.id) : null;
  return (
    <>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">Mi plan</h1>
      {sp.pago === "ok" && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">Recibimos tu pago. Tu plan ya está activo.</p>}
      {sp.nuevo === "1" && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">Recibimos tu solicitud. Te contactaremos para acordar el pago y activar el plan.</p>}
      <PlanGastosAviso className="mt-4" />
      <PlanCancelacionAviso className="mt-3" />
      <section className="mt-6 rounded-2xl border border-line p-6">
        {v.sub.status === "solicitada" &&
          (pay?.due ? (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              <span>Falta el pago del primer mes ({formatMoney(pay.due.amountCents, "GTQ")}) para activar tu plan.</span>
              <Link href={`/pagar/plan/${v.sub.id}`} className="rounded-lg bg-ink px-4 py-2 font-medium text-white hover:bg-black">{onlinePayments() ? "Pagar con tarjeta" : "Ver cómo pagar"}</Link>
            </div>
          ) : (
            <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">En trámite: un abogado te contactará para activarlo.</p>
          ))}
        {v.sub.status === "pausada" && <p className="mb-4 rounded-lg bg-paper p-3 text-sm">Tu plan está en pausa. Escríbenos para reanudarlo.</p>}
        <SubscriptionUsage v={v} showServices />
        <p className="mt-4 text-xs text-ink-soft">Al pedir un servicio incluido, tu abogado lo aplica a tu plan y lo verás en la solicitud.</p>
      </section>
      <p className="mt-3 text-sm"><Link href={planTermsHref(v.plan.slug)} className="font-medium text-brand underline">Términos y condiciones de tu plan {v.plan.name}</Link></p>
      <CancelSection planSlug={v.plan.slug} subId={v.sub.id} startedAt={v.sub.startedAt} cancelAt={v.sub.cancelAt} review={v.sub.cancelReview} />
      {history.length > 0 && (
        <>
          <h2 className="mt-8 font-semibold">Solicitudes cubiertas por el plan</h2>
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line text-sm">
            {history.map((h) => (
              <li key={h.reference} className="flex flex-wrap gap-x-4 px-5 py-3">
                <Link href={`/portal/solicitudes/${h.reference}`} className="whitespace-nowrap font-mono text-brand">{h.reference}</Link>
                <span>{h.serviceName}</span>
                <span className="ml-auto text-ink-soft">{h.allowanceName}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

// Último día del plan: la fecha de fin es la medianoche en que empezaría el mes siguiente.
const fecha = (d: Date) => new Date(d.getTime() - 1).toLocaleDateString("es-GT", { timeZone: "America/Guatemala", dateStyle: "long" });

/** Cancelar el plan: muestra la fecha de fin y lo que implica antes de confirmar, y deja arrepentirse antes de esa fecha. */
async function CancelSection({ planSlug, subId, startedAt, cancelAt, review }: { planSlug: string; subId: string; startedAt: Date | null; cancelAt: Date | null; review: boolean }) {
  const pre = await previewCancellation(subId);
  if (!pre) return null;
  const { plan, matters, extras, litigationWorked } = pre;
  const asuntos = matters.map((m) => `${m.reference} · ${m.serviceName}`);
  if (cancelAt) {
    const pendientes = pendingCharges(startedAt, cancelAt);
    const anual = plan.kind === "programada" && plan.anual;
    return (
      <section id="cancelar" className="mt-6 space-y-2 rounded-2xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-900">
        <p className="font-medium">Pediste cancelar tu plan.</p>
        {cancelacionTextos({ endsAt: fecha(cancelAt), review: review && litigationWorked, extras: review ? extras : [], pendientes: anual ? 0 : pendientes, anual, matters: asuntos }).map((t) => <p key={t}>{t}</p>)}
        <ActionForm action={keepMyPlan} submitLabel="Mantener mi plan" pendingLabel="Un momento…" buttonClassName="rounded-lg border border-amber-400 bg-white px-4 py-2 font-medium hover:bg-amber-100">
          <input type="hidden" name="id" value={subId} />
        </ActionForm>
      </section>
    );
  }
  return (
    <details id="cancelar" className="mt-6 rounded-2xl border border-line p-6 text-sm">
      <summary className="cursor-pointer font-medium">Cancelar mi plan</summary>
      <div className="mt-3 space-y-2 text-ink-soft">
        {plan.kind === "inmediata" ? (
          <p>Tu plan todavía no está pagado. Si lo cancelas, se cierra hoy y no se cobra nada.</p>
        ) : (
          cancelacionTextos({ endsAt: fecha(plan.endsAt), review: plan.revision && litigationWorked, extras, pendientes: plan.pendientes, anual: plan.anual, matters: [] }).map((t) => <p key={t}>{t}</p>)
        )}
        <p>Puedes arrepentirte antes de esa fecha. Detalle en los <Link href={planTermsHref(planSlug)} className="font-medium text-brand underline">Términos y condiciones</Link>.</p>
      </div>
      <ActionForm action={cancelMyPlan} submitLabel="Sí, cancelar mi plan" pendingLabel="Cancelando…" className="mt-4 space-y-3" buttonClassName="rounded-lg bg-red-700 px-4 py-2 font-medium text-white hover:bg-red-800 disabled:opacity-50">
        <input type="hidden" name="id" value={subId} />
        {plan.kind === "programada" && asuntos.length > 0 && (
          <div role="alert" className="rounded-xl bg-red-50 p-4 text-red-900 ring-1 ring-red-200">
            <p className="font-medium">Tienes asuntos abiertos con nuestros abogados:</p>
            <ul className="mt-1 list-inside list-disc">{asuntos.map((a) => <li key={a}>{a}</li>)}</ul>
            <p className="mt-2">Al terminar tu plan el {fecha(plan.endsAt)}, la firma ya no atenderá estos asuntos. Debes nombrar a otro abogado antes de esa fecha. Hasta entonces seguimos cuidando tus plazos. Te entregaremos tu expediente y, si hay un juicio en curso, avisaremos al tribunal.</p>
            <label className="mt-2 flex items-start gap-2"><input type="checkbox" name="asuntos" value="si" required className="mt-1" /> Entiendo que la firma dejará de atender estos asuntos y que debo nombrar a otro abogado.</label>
          </div>
        )}
        <label className="flex items-start gap-2"><input type="checkbox" name="confirmo" value="si" required className="mt-1" /> Entiendo lo anterior y quiero cancelar mi plan.</label>
      </ActionForm>
    </details>
  );
}
