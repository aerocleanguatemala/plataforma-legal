import { PlanGastosAviso } from "@/components/plan-aviso";
import { ActionForm } from "@/components/action-form";
import { pendingCharges, previewCancellation } from "@/lib/subscriptions/cancel";
import { cancelMyPlan, keepMyPlan } from "./actions";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SubscriptionUsage } from "@/components/subscription-usage";
import { requireUser } from "@/lib/session";
import { paymentInfoForSubscription } from "@/lib/payments";
import { formatMoney } from "@/lib/quote/engine";
import { getCreditHistory, getOpenSubscriptionForUser } from "@/lib/subscriptions/data";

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
      <section className="mt-6 rounded-2xl border border-line p-6">
        {v.sub.status === "solicitada" &&
          (pay?.due ? (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              <span>Falta el pago del primer mes ({formatMoney(pay.due.amountCents, "GTQ")}) para activar tu plan.</span>
              <Link href={`/pagar/plan/${v.sub.id}`} className="rounded-lg bg-ink px-4 py-2 font-medium text-white hover:bg-black">Pagar con tarjeta</Link>
            </div>
          ) : (
            <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">En trámite: un abogado te contactará para activarlo.</p>
          ))}
        {v.sub.status === "pausada" && <p className="mb-4 rounded-lg bg-paper p-3 text-sm">Tu plan está en pausa. Escríbenos para reanudarlo.</p>}
        <SubscriptionUsage v={v} showServices />
        <p className="mt-4 text-xs text-ink-soft">Al pedir un servicio incluido, tu abogado lo aplica a tu plan y lo verás en la solicitud.</p>
      </section>
      <CancelSection subId={v.sub.id} startedAt={v.sub.startedAt} cancelAt={v.sub.cancelAt} review={v.sub.cancelReview} />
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

const fecha = (d: Date) => d.toLocaleDateString("es-GT", { timeZone: "America/Guatemala", dateStyle: "long" });

/** Cancelar el plan: muestra la fecha de fin antes de confirmar y deja arrepentirse antes de esa fecha. */
const cobros = (n: number) => (n === 1 ? "1 mensualidad" : `${n} mensualidades`);

async function CancelSection({ subId, startedAt, cancelAt, review }: { subId: string; startedAt: Date | null; cancelAt: Date | null; review: boolean }) {
  if (cancelAt || review) {
    return (
      <section id="cancelar" className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-900">
        {cancelAt ? (
          pendingCharges(startedAt, cancelAt) > 0 ? (
            <p><span className="font-medium">Pediste cancelar tu plan.</span> Termina el {fecha(cancelAt)}, por la permanencia mínima de 3 meses. Hasta esa fecha se siguen cobrando las mensualidades: falta cobrar {cobros(pendingCharges(startedAt, cancelAt))}. Después no se te cobra nada más.</p>
          ) : (
            <p><span className="font-medium">Pediste cancelar tu plan.</span> Termina el {fecha(cancelAt)}. Hasta ese día lo sigues usando y no se te cobra nada más.</p>
          )
        ) : (
          <p><span className="font-medium">Pediste cancelar tu plan.</span> Como incluye un litigio que ya trabajamos, la firma revisará tu caso y te dirá por escrito el monto pendiente antes de cerrar el plan. Mientras tanto, tu mensualidad se sigue cobrando.</p>
        )}
        <ActionForm action={keepMyPlan} submitLabel="Mantener mi plan" pendingLabel="Un momento…" buttonClassName="rounded-lg border border-amber-400 bg-white px-4 py-2 font-medium hover:bg-amber-100">
          <input type="hidden" name="id" value={subId} />
        </ActionForm>
      </section>
    );
  }
  const pre = await previewCancellation(subId);
  if (!pre) return null;
  const { plan } = pre;
  return (
    <details id="cancelar" className="mt-6 rounded-2xl border border-line p-6 text-sm">
      <summary className="cursor-pointer font-medium">Cancelar mi plan</summary>
      <div className="mt-3 space-y-2 text-ink-soft">
        {plan.kind === "inmediata" && <p>Tu plan todavía no está pagado. Si lo cancelas, se cierra hoy y no se cobra nada.</p>}
        {plan.kind === "programada" && (
          <>
            <p>Si cancelas, tu plan termina el <span className="font-medium text-ink">{fecha(plan.endsAt)}</span>. Hasta ese día sigues usando todo lo que incluye.</p>
            {plan.minimo ? (
              <p>Esa fecha incluye la permanencia mínima de 3 meses: hasta entonces se siguen cobrando las mensualidades (falta cobrar {cobros(plan.pendientes)}). Después no se te cobra nada más. Puedes arrepentirte antes de que llegue.</p>
            ) : (
              <p>No se te hará ningún cobro más. Puedes arrepentirte antes de esa fecha.</p>
            )}
          </>
        )}
        {plan.kind === "revision" && (
          <p>Tu plan incluye un litigio que ya trabajamos y no han pasado 12 meses. Si cancelas, según los Términos pagas lo menor entre el litigio trabajado y los meses que faltan. La firma revisará tu caso y te dirá el monto por escrito antes de cerrar el plan. Mientras revisa, tu mensualidad se sigue cobrando.</p>
        )}
        <p>Detalle en los <Link href="/terminos#cancelacion-planes" className="font-medium text-brand underline">Términos y condiciones</Link>.</p>
      </div>
      <ActionForm action={cancelMyPlan} submitLabel="Sí, cancelar mi plan" pendingLabel="Cancelando…" className="mt-4" buttonClassName="rounded-lg bg-red-700 px-4 py-2 font-medium text-white hover:bg-red-800 disabled:opacity-50">
        <input type="hidden" name="id" value={subId} />
        <label className="flex items-start gap-2"><input type="checkbox" name="confirmo" value="si" required className="mt-1" /> Entiendo lo anterior y quiero cancelar mi plan.</label>
      </ActionForm>
    </details>
  );
}
