"use client";

import { startTransition, useActionState } from "react";
import { AcceptLegalLabel } from "@/components/legal-doc";
import { requestSubscription, type SubscribeState } from "@/app/(sitio)/planes/[slug]/actions";

const field = "mt-1 w-full rounded-xl border border-line px-3 py-2.5 outline-none focus:border-brand";

export function SubscribeForm({ planId, plan, name, email }: { planId: string; plan: { slug: string; name: string }; name: string; email: string }) {
  const [state, action, pending] = useActionState<SubscribeState, FormData>(requestSubscription, {});
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
      className="mt-8 space-y-4 rounded-2xl border border-line p-6"
    >
      <input type="hidden" name="planId" value={planId} />
      <p className="text-sm text-ink-soft">A nombre de <span className="font-medium text-ink">{name}</span> ({email})</p>
      <label className="block text-sm">Empresa (si el plan es para una empresa)<input name="companyName" className={field} /></label>
      <label className="block text-sm">Teléfono<input name="contactPhone" required inputMode="tel" className={field} /></label>
      <label className="block text-sm">
        NIT (de la empresa o de la persona que contrata)
        <input name="taxId" required autoComplete="off" placeholder="Ej.: 1234567-8" className={field} />
        <span className="mt-1 block text-xs text-ink-soft">Solo puede haber un plan vigente por NIT.</span>
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="accept" required className="mt-1" />
        <span>
          Entiendo que lo que no use no se acumula y que lo no incluido se cotiza aparte. <AcceptLegalLabel plan={plan} />
        </span>
      </label>
      {state.error && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-sm text-red-700">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-full bg-ink px-5 py-3 font-medium text-white hover:bg-black disabled:opacity-50">
        {pending ? "Enviando…" : "Pedir este plan"}
      </button>
    </form>
  );
}
