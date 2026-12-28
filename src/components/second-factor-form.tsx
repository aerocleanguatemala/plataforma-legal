"use client";

import { useActionState, useEffect, useState } from "react";
import { verifySecondFactor, type CodeState } from "@/app/(sitio)/cuenta/actions";

const input = "mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 text-lg tracking-widest outline-none focus:border-brand";

export function SecondFactorForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<CodeState, FormData>(verifySecondFactor, {});
  const [mode, setMode] = useState<"app" | "respaldo">("app");
  useEffect(() => {
    if (state.redirectTo) window.location.assign(state.redirectTo);
  }, [state]);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="mode" value={mode} />
      <label className="block">
        <span className="text-sm font-medium">
          {mode === "app" ? "Código de tu app autenticadora" : "Código de respaldo"}
        </span>
        <input
          key={mode}
          name="code"
          required
          autoFocus
          autoComplete="one-time-code"
          inputMode={mode === "app" ? "numeric" : "text"}
          maxLength={mode === "app" ? 7 : 40}
          className={input}
        />
      </label>
      {state.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-full bg-ink px-5 py-3 font-medium text-white hover:bg-black disabled:opacity-50">
        {pending ? "Verificando…" : "Verificar"}
      </button>
      <button
        type="button"
        onClick={() => setMode(mode === "app" ? "respaldo" : "app")}
        className="w-full text-center text-sm text-brand"
      >
        {mode === "app" ? "No tengo mi teléfono: usar un código de respaldo" : "Usar el código de la app"}
      </button>
    </form>
  );
}
