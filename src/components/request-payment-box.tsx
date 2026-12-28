import Link from "next/link";
import { onlinePayments, paymentInfoForRequest } from "@/lib/payments";
import { formatMoney } from "@/lib/quote/engine";

const day = (d: Date) => d.toLocaleDateString("es-GT", { timeZone: "America/Guatemala", dateStyle: "medium" });

/** En la solicitud del cliente: botón para pagar si hay un cobro pendiente, o constancia de lo pagado. */
export async function RequestPaymentBox({ reference }: { reference: string }) {
  const info = await paymentInfoForRequest(reference);
  if (!info) return null;
  if (info.due && !info.intakePending)
    return (
      <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink/15 bg-white p-5 text-sm shadow-sm">
        <div>
          <p className="font-semibold">{info.due.existing?.part === "saldo" ? "Saldo contra entrega" : "Pago pendiente"}</p>
          <p className="mt-0.5 text-ink-soft">
            {info.due.description} · <span className="font-medium text-ink tabular-nums">{formatMoney(info.due.amountCents, "GTQ")}</span>
          </p>
          {info.paidTotal > 0 && <p className="mt-0.5 text-xs text-ink-soft">Ya pagaste {formatMoney(info.paidTotal, "GTQ")}.</p>}
        </div>
        <Link href={`/pagar/${reference}`} className="rounded-full bg-ink px-5 py-2.5 font-medium text-white hover:bg-black">
          {onlinePayments() ? "Pagar con tarjeta" : "Ver cómo pagar"}
        </Link>
      </section>
    );
  if (!info.paid && info.awaitingConfirmation && info.request.priceShownToClient)
    return (
      <section className="mt-6 rounded-2xl border border-line bg-white p-5 text-sm">
        <p className="font-semibold">Todavía no pagas nada</p>
        <p className="mt-0.5 text-ink-soft">
          Un abogado te contactará en menos de 24 horas para confirmar tu caso y el precio. Después te decimos cómo pagar.
        </p>
      </section>
    );
  if (!info.paid) return null;
  const paidParts = info.history.filter((p) => p.status === "pagado").reverse();
  const advanceOnly = info.request.paymentPlan === "mitad" && !paidParts.some((p) => p.part === "saldo");
  return (
    <div className="mt-6 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900 ring-1 ring-emerald-200">
      {paidParts.map((p) => (
        <p key={p.id}>
          {p.part === "anticipo" ? "Anticipo (50 %) pagado" : p.part === "saldo" ? "Saldo pagado" : p.provider === "transferencia" ? "Pago recibido" : "Pagado con tarjeta"}:{" "}
          <span className="font-semibold tabular-nums">{formatMoney(p.amountCents, p.currency)}</span>
          {p.installments ? ` en ${p.installments} cuotas` : ""}
          {p.paidAt && ` · ${day(p.paidAt)}`}
        </p>
      ))}
      {advanceOnly && <p className="mt-1 text-emerald-800">El otro 50 % se paga cuando tu trámite esté listo para entregar.</p>}
    </div>
  );
}
