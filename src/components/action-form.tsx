"use client";

import { startTransition, useActionState, type ReactNode } from "react";

export type FormState = { error?: string; ok?: string; nonce?: number };

/**
 * Formulario con Server Action que muestra error o confirmación.
 * Si falla, conserva lo escrito; si sale bien, se limpia (cambia la key).
 */
export function ActionForm({
  action,
  children,
  submitLabel,
  pendingLabel = "Guardando…",
  className = "",
  buttonClassName = "rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-black disabled:opacity-50",
}: {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  children: ReactNode;
  submitLabel: string;
  pendingLabel?: string;
  className?: string;
  buttonClassName?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form
      key={state.nonce ?? 0}
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => formAction(fd));
      }}
    >
      {children}
      {state.error && <p role="alert" className="mt-2 rounded-lg bg-red-50 p-2.5 text-sm text-red-700">{state.error}</p>}
      {state.ok && !state.error && <p role="status" className="mt-2 text-sm text-emerald-700">{state.ok}</p>}
      <button disabled={pending} className={`mt-3 ${buttonClassName}`}>{pending ? pendingLabel : submitLabel}</button>
    </form>
  );
}
