"use client";

import { useActionState, useState } from "react";
import type { PayState } from "@/app/(sitio)/pagar/actions";
import { AcceptLegalLabel } from "@/components/legal-doc";
import { formatMoney } from "@/lib/quote/engine";

/** Pago del 100 % con opción de cuotas en la pasarela. El 50 % / 50 % quedó desactivado (17 dic 2026) y solo aplica a pagos antiguos. */
export function PayChoice({
  action,
  reference,
  total,
  halfAllowed,
  initial,
}: {
  action: (prev: PayState, fd: FormData) => Promise<PayState>;
  reference: string;
  total: number;
  halfAllowed: boolean;
  initial: "total" | "mitad";
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const [plan, setPlan] = useState<"total" | "mitad">(halfAllowed ? initial : "total");
  const first = Math.ceil(total / 2);
  const option = (value: "total" | "mitad", title: string, body: string, amount: number) => (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-xl p-4 ring-1 ${plan === value ? "bg-brand-soft/50 ring-brand" : "ring-line hover:ring-ink/30"}`}
    >
      <input type="radio" name="plan" value={value} checked={plan === value} onChange={() => setPlan(value)} className="mt-1" />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-medium">{title}</span>
          <span className="font-semibold tabular-nums">{formatMoney(amount, "GTQ")}</span>
        </span>
        <span className="mt-0.5 block text-sm text-ink-soft">{body}</span>
      </span>
    </label>
  );
  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="reference" value={reference} />
      {halfAllowed && (
        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-medium">¿Cómo quieres pagar?</legend>
          {option("total", "Todo de una vez", "Con tarjeta de crédito puedes elegir cuotas (3, 6, 12, 18 o 24) al pagar, según tu banco.", total)}
          {option("mitad", "50 % ahora y 50 % al recibir", `Pagas ${formatMoney(first, "GTQ")} hoy y ${formatMoney(total - first, "GTQ")} cuando tu trámite esté listo para entregar.`, first)}
        </fieldset>
      )}
      {!halfAllowed && (
        <p className="rounded-lg bg-paper p-3 text-sm text-ink-soft ring-1 ring-line">
          Pagas el 100 % del servicio. Con tarjeta de crédito puedes elegir cuotas (3, 6, 12, 18 o 24) al pagar, según tu banco.
        </p>
      )}
      <label className="flex items-start gap-2.5 text-sm">
        <input type="checkbox" name="acceptLegal" required className="mt-0.5 h-4 w-4 accent-[var(--color-brand)]" />
        <span className="text-ink-soft"><AcceptLegalLabel prefix="Al pagar acepto los" /></span>
      </label>
      {state.error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-ink px-5 py-3.5 font-medium text-white hover:bg-black disabled:opacity-50"
      >
        {pending ? "Abriendo el pago…" : `Pagar ${formatMoney(plan === "mitad" ? first : total, "GTQ")} con tarjeta`}
      </button>
    </form>
  );
}
