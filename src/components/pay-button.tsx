"use client";

import { useActionState } from "react";
import type { PayState } from "@/app/(sitio)/pagar/actions";

export function PayButton({
  action,
  hidden,
  label,
}: {
  action: (prev: PayState, fd: FormData) => Promise<PayState>;
  hidden: Record<string, string>;
  label: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction}>
      {Object.entries(hidden).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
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
