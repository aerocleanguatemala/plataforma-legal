import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SubscriptionUsage } from "@/components/subscription-usage";
import { requireUser } from "@/lib/session";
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
  return (
    <>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">Mi plan</h1>
      {sp.nuevo === "1" && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">Recibimos tu solicitud. Te contactaremos para acordar el pago y activar el plan.</p>}
      <section className="mt-6 rounded-2xl border border-line p-6">
        {v.sub.status === "solicitada" && <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">En trámite: un abogado te contactará para activarlo.</p>}
        {v.sub.status === "pausada" && <p className="mb-4 rounded-lg bg-paper p-3 text-sm">Tu plan está en pausa. Escríbenos para reanudarlo.</p>}
        <SubscriptionUsage v={v} showServices />
        <p className="mt-4 text-xs text-ink-soft">Al pedir un servicio incluido, tu abogado lo aplica a tu plan y lo verás en la solicitud.</p>
      </section>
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
