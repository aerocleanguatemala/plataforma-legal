import Link from "next/link";
import { paymentInfoForRequest } from "@/lib/payments";
import { formatMoney } from "@/lib/quote/engine";

/** En la solicitud del cliente: botón para pagar si hay un cobro pendiente, o constancia del pago. */
export async function RequestPaymentBox({ reference }: { reference: string }) {
  const info = await paymentInfoForRequest(reference);
  if (!info) return null;
  if (info.paid)
    return (
      <p className="mt-6 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900 ring-1 ring-emerald-200">
        Pagado con tarjeta: <span className="font-semibold tabular-nums">{formatMoney(info.paid.amountCents, info.paid.currency)}</span>
        {info.paid.paidAt && ` · ${info.paid.paidAt.toLocaleDateString("es-GT", { timeZone: "America/Guatemala", dateStyle: "medium" })}`}
      </p>
    );
  if (!info.due) return null;
  return (
    <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink/15 bg-white p-5 text-sm shadow-sm">
      <div>
        <p className="font-semibold">Pago pendiente</p>
        <p className="mt-0.5 text-ink-soft">
          {info.due.description} · <span className="font-medium text-ink tabular-nums">{formatMoney(info.due.amountCents, "GTQ")}</span>
        </p>
      </div>
      <Link href={`/pagar/${reference}`} className="rounded-xl bg-ink px-5 py-2.5 font-medium text-white hover:bg-black">
        Pagar con tarjeta
      </Link>
    </section>
  );
}
