"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn, signUp, type AuthState } from "@/app/(sitio)/cuenta/actions";
import { AcceptLegalLabel } from "@/components/legal-doc";

const input = "mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 outline-none focus:border-brand";

export function AuthForm({ mode, next }: { mode: "ingresar" | "registro"; next: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === "ingresar" ? signIn : signUp, {});
  const q = next !== "/portal" ? `?next=${encodeURIComponent(next)}` : "";
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      {mode === "registro" && (
        <label className="block">
          <span className="text-sm font-medium">Nombre completo</span>
          <input name="name" required autoComplete="name" defaultValue={state.name} className={input} />
        </label>
      )}
      <label className="block">
        <span className="text-sm font-medium">Correo</span>
        <input name="email" type="email" required autoComplete="email" defaultValue={state.email} className={input} />
      </label>
      <label className="block">
        <span className="text-sm font-medium">Contraseña</span>
        <input
          name="password"
          type="password"
          required
          minLength={mode === "registro" ? 10 : undefined}
          autoComplete={mode === "registro" ? "new-password" : "current-password"}
          className={input}
        />
        {mode === "registro" && <span className="mt-1 block text-xs text-ink-soft">Mínimo 10 caracteres.</span>}
      </label>
      {mode === "ingresar" && (
        <p className="-mt-2 text-right text-sm">
          <Link href="/recuperar" className="font-medium text-brand">¿Olvidaste tu contraseña?</Link>
        </p>
      )}
      {mode === "registro" && (
        <label className="block">
          <span className="text-sm font-medium">Confirma la contraseña</span>
          <input name="confirm" type="password" required autoComplete="new-password" className={input} />
        </label>
      )}
      {mode === "registro" && (
        <label className="flex items-start gap-2.5 text-sm">
          <input type="checkbox" name="acceptLegal" required className="mt-0.5 h-4 w-4 accent-[var(--color-brand)]" />
          <span className="text-ink-soft"><AcceptLegalLabel /></span>
        </label>
      )}
      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{state.error}</p>
      )}
      <button disabled={pending} className="w-full rounded-full bg-ink px-5 py-3 font-medium text-white hover:bg-black disabled:opacity-50">
        {pending ? "Un momento…" : mode === "ingresar" ? "Ingresar" : "Crear cuenta"}
      </button>
      <p className="text-center text-sm text-ink-soft">
        {mode === "ingresar" ? (
          <>¿No tienes cuenta? <Link href={`/registro${q}`} className="font-medium text-brand">Crear cuenta</Link></>
        ) : (
          <>¿Ya tienes cuenta? <Link href={`/ingresar${q}`} className="font-medium text-brand">Ingresar</Link></>
        )}
      </p>
    </form>
  );
}
