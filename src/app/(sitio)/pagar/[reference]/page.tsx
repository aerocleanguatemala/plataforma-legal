import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { paymentInfoForRequest, providerFor } from "@/lib/payments";
import { formatMoney } from "@/lib/quote/engine";
import { getSession } from "@/lib/session";
import { PaymentSummary, CardLogos } from "@/components/payment-summary";
import { PayButton } from "@/components/pay-button";
import { payRequest } from "../actions";

export const metadata: Metadata = { title: "Pagar", robots: { index: false } };

export default function Page(props: PageProps<"/pagar/[reference]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-xl px-5 py-16 text-ink-soft">Cargando…</div>}>
      <Pay {...props} />
    </Suspense>
  );
}

async function Pay({ params, searchParams }: PageProps<"/pagar/[reference]">) {
  const { reference } = await params;
  if (!/^NF-[A-Z0-9]{8}$/.test(reference)) notFound();
  const sp = await searchParams;
  const info = await paymentInfoForRequest(reference);
  if (!info) notFound();
  const session = await getSession();
  const back = session && info.request.userId === session.user.id ? `/portal/solicitudes/${reference}` : `/solicitud/${reference}`;
  const provider = providerFor();

  return (
    <div className="mx-auto max-w-xl px-5 py-12">
      <p className="text-sm text-ink-soft">
        Solicitud <span className="font-mono">{reference}</span>
      </p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">{info.serviceName}</h1>

      {sp.cancelado === "1" && (
        <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          No se completó el pago. No se hizo ningún cobro; puedes intentarlo de nuevo.
        </p>
      )}

      {info.paid ? (
        <div className="mt-6 rounded-2xl bg-emerald-50 p-5 text-sm text-emerald-900 ring-1 ring-emerald-200">
          <p className="font-semibold">Pago recibido</p>
          <p className="mt-1">
            Pagaste {formatMoney(info.paid.amountCents, info.paid.currency)}
            {info.paid.paidAt && ` el ${info.paid.paidAt.toLocaleDateString("es-GT", { timeZone: "America/Guatemala", dateStyle: "long" })}`}.
          </p>
          <Link href={back} className="mt-3 inline-block font-medium text-emerald-900 underline">Ver mi solicitud →</Link>
        </div>
      ) : info.due ? (
        <div className="mt-6 space-y-5">
          <p className="text-ink-soft">
            {info.due.existing?.createdBy.startsWith("firma")
              ? "El abogado revisó tu caso. Al pagar, empezamos a trabajar."
              : "Paga ahora y el abogado empieza en cuanto completes los requisitos."}
          </p>
          <PaymentSummary lines={info.due.breakdown} total={info.due.amountCents} currency="GTQ" />
          <PayButton action={payRequest} hidden={{ reference }} label={`Pagar ${formatMoney(info.due.amountCents, "GTQ")} con tarjeta`} />
          <CardLogos />
          <p className={`text-center text-xs ${provider.name === "prueba" ? "font-medium text-amber-800" : "text-ink-soft"}`}>{provider.label}</p>
          <p className="text-center text-xs text-ink-soft">
            Las tasas e impuestos de terceros que no aparecen arriba se cobran al costo, con su comprobante.
          </p>
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-line p-5 text-sm">
          <p className="font-medium">No hay nada que pagar todavía</p>
          <p className="mt-1 text-ink-soft">Un abogado revisará tu caso y te enviará la propuesta con el monto. Te avisaremos por correo.</p>
          <Link href={back} className="mt-3 inline-block font-medium text-brand">Ver mi solicitud →</Link>
        </div>
      )}
    </div>
  );
}
