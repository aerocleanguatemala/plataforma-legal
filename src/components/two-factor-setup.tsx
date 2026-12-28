"use client";

import { useActionState, useEffect } from "react";
import { startSetup, type SetupState } from "@/app/(sitio)/cuenta/seguridad/actions";

const input = "mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 outline-none focus:border-brand";

export function TwoFactorSetup({ next }: { next: string }) {
  const [state, action, pending] = useActionState<SetupState, FormData>(startSetup, { step: "password" });
  useEffect(() => {
    if (state.step === "done") window.location.assign(state.redirectTo);
  }, [state]);

  if (state.step === "done") return <p className="text-emerald-700">Listo. Entrando…</p>;

  if (state.step === "password") {
    return (
      <form action={action} className="space-y-4">
        <label className="block">
          <span className="text-sm font-medium">Confirma tu contraseña para empezar</span>
          <input name="password" type="password" required autoComplete="current-password" className={input} />
        </label>
        {state.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
        <button disabled={pending} className="rounded-full bg-ink px-5 py-3 font-medium text-white hover:bg-black disabled:opacity-50">
          {pending ? "Un momento…" : "Continuar"}
        </button>
      </form>
    );
  }

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="intent" value="confirm" />
      <input type="hidden" name="next" value={next} />
      <ol className="space-y-6 text-sm">
        <li>
          <p className="font-medium">1. Escanea este código con tu app autenticadora</p>
          <p className="mt-1 text-ink-soft">Sirve Google Authenticator, Microsoft Authenticator, 1Password o similar.</p>
          <div className="mt-3 w-44 rounded-xl border border-line bg-white p-2" dangerouslySetInnerHTML={{ __html: state.qrSvg }} />
          <details className="mt-2 text-ink-soft">
            <summary className="cursor-pointer">¿No puedes escanear? Escribe la clave</summary>
            <code className="mt-1 block break-all rounded-lg bg-paper p-2 font-mono text-ink">{state.secret}</code>
          </details>
        </li>
        <li>
          <p className="font-medium">2. Guarda tus códigos de respaldo</p>
          <p className="mt-1 text-ink-soft">
            Cada uno sirve una sola vez si pierdes el teléfono. Guárdalos en un lugar seguro; no los volveremos a mostrar.
          </p>
          <ul className="mt-3 grid grid-cols-2 gap-2 font-mono sm:grid-cols-4">
            {state.backupCodes.map((c) => (
              <li key={c} className="rounded-lg bg-paper px-2 py-1.5 text-center">{c}</li>
            ))}
          </ul>
        </li>
        <li>
          <label className="block">
            <span className="font-medium">3. Escribe el código de 6 dígitos que muestra la app</span>
            <input name="code" required inputMode="numeric" autoComplete="one-time-code" maxLength={7} className={`${input} max-w-48 text-lg tracking-widest`} />
          </label>
        </li>
      </ol>
      {state.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      <button disabled={pending} className="rounded-full bg-ink px-5 py-3 font-medium text-white hover:bg-black disabled:opacity-50">
        {pending ? "Verificando…" : "Activar verificación en dos pasos"}
      </button>
    </form>
  );
}
