"use client";

import { useActionState } from "react";
import type { PayState } from "@/app/(sitio)/pagar/actions";
import { AcceptLegalLabel } from "@/components/legal-doc";

export function PayButton({
  action,
  hidden,
  label,
  plan,
}: {
  action: (prev: PayState, fd: FormData) => Promise<PayState>;
  hidden: Record<string, string>;
  label: string;
  /** Si es el pago de un plan, la casilla enlaza también a los términos de ese plan. */
  plan?: { slug: string; name: string };
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction}>
      {Object.entries(hidden).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <label className="mb-3 flex items-start gap-2.5 text-sm">
        <input type="checkbox" name="acceptLegal" required className="mt-0.5 h-4 w-4 accent-[var(--color-brand)]" />
        <span className="text-ink-soft"><AcceptLegalLabel prefix="Al pagar acepto los" plan={plan} /></span>
      </label>
      {state.error && <p className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-ink px-5 py-3.5 font-medium text-white hover:bg-black disabled:opacity-50"
      >
        {pending ? "Abriendo el pago…" : label}
      </button>
    </form>
  );
}
