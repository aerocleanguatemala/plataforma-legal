"use client";

import { useActionState } from "react";
import { simulatePayment } from "../../actions";

const input = "mt-1 w-full rounded-xl border border-line px-3.5 py-2.5 text-base";

export function SimulatedCardForm({ paymentId }: { paymentId: string }) {
  const [state, action, pending] = useActionState(simulatePayment, {});
  return (
    <form action={action} className="mt-6 space-y-4 text-sm">
      <input type="hidden" name="paymentId" value={paymentId} />
      <label className="block">
        <span className="font-medium">Número de tarjeta</span>
        <input name="card" inputMode="numeric" autoComplete="off" defaultValue="4242 4242 4242 4242" className={input} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="font-medium">Vence</span>
          <input name="exp" defaultValue="12/30" className={input} />
        </label>
        <label className="block">
          <span className="font-medium">CVV</span>
          <input name="cvv" defaultValue="123" className={input} />
        </label>
      </div>
      <label className="block">
        <span className="font-medium">Forma de pago</span>
        <select name="cuotas" defaultValue="0" className={input}>
          <option value="0">De contado</option>
          {[3, 6, 12, 18, 24].map((n) => (
            <option key={n} value={n}>
              {n} cuotas (tarjeta de crédito)
            </option>
          ))}
        </select>
      </label>
      {state.error && <p className="rounded-lg bg-red-50 p-3 text-red-800 ring-1 ring-red-200">{state.error}</p>}
      <button type="submit" disabled={pending} className="w-full rounded-full bg-ink px-5 py-3.5 font-medium text-white hover:bg-black disabled:opacity-50">
        {pending ? "Procesando…" : "Pagar (prueba)"}
      </button>
      <p className="text-center text-xs text-ink-soft">4242 4242 4242 4242 aprueba · 4000 0000 0000 0002 rechaza</p>
    </form>
  );
}
