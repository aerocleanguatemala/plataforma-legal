"use client";

import Link from "next/link";
import { useActionState } from "react";
import { changePassword, requestReset, resetPassword, type PwState } from "@/app/(sitio)/cuenta/password-actions";

const input = "mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 outline-none focus:border-brand";
const button = "w-full rounded-full bg-ink px-5 py-3 font-medium text-white hover:bg-black disabled:opacity-50";

function ErrorBox({ text }: { text?: string }) {
  return text ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{text}</p> : null;
}

function NewPasswordFields() {
  return (
    <>
      <label className="block">
        <span className="text-sm font-medium">Contraseña nueva</span>
        <input name="password" type="password" required minLength={10} autoComplete="new-password" className={input} />
        <span className="mt-1 block text-xs text-ink-soft">Mínimo 10 caracteres.</span>
      </label>
      <label className="block">
        <span className="text-sm font-medium">Confírmala</span>
        <input name="confirm" type="password" required autoComplete="new-password" className={input} />
      </label>
    </>
  );
}

export function RequestResetForm() {
  const [state, action, pending] = useActionState<PwState, FormData>(requestReset, {});
  if (state.ok) {
    return (
      <p role="status" className="rounded-xl bg-emerald-50 p-4 text-emerald-900">
        Si hay una cuenta con <b>{state.email}</b>, te enviamos un enlace para elegir una contraseña nueva. Vence en 1 hora.
        Revisa también la carpeta de correo no deseado.
      </p>
    );
  }
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="text-sm font-medium">Correo de tu cuenta</span>
        <input name="email" type="email" required autoComplete="email" defaultValue={state.email} className={input} />
      </label>
      <ErrorBox text={state.error} />
      <button disabled={pending} className={button}>{pending ? "Un momento…" : "Enviarme el enlace"}</button>
      <p className="text-center text-sm text-ink-soft">
        <Link href="/ingresar" className="font-medium text-brand">Volver a ingresar</Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState<PwState, FormData>(resetPassword, {});
  if (state.ok) {
    return (
      <div role="status" className="space-y-4">
        <p className="rounded-xl bg-emerald-50 p-4 text-emerald-900">Listo, ya puedes ingresar con tu contraseña nueva.</p>
        <Link href="/ingresar" className={`${button} block text-center`}>Ingresar</Link>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <NewPasswordFields />
      <ErrorBox text={state.error} />
      {state.error?.includes("Pide uno nuevo") && (
        <p className="text-sm"><Link href="/recuperar" className="font-medium text-brand">Pedir un enlace nuevo</Link></p>
      )}
      <button disabled={pending} className={button}>{pending ? "Un momento…" : "Guardar contraseña"}</button>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState<PwState, FormData>(changePassword, {});
  return (
    <form action={action} key={state.ok ? "ok" : "form"} className="space-y-4">
      <label className="block">
        <span className="text-sm font-medium">Contraseña actual</span>
        <input name="current" type="password" required autoComplete="current-password" className={input} />
      </label>
      <NewPasswordFields />
      <ErrorBox text={state.error} />
      {state.ok && (
        <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">
          Contraseña actualizada. Cerramos tu sesión en los demás dispositivos.
        </p>
      )}
      <button disabled={pending} className="rounded-full bg-ink px-5 py-3 font-medium text-white hover:bg-black disabled:opacity-50">
        {pending ? "Un momento…" : "Cambiar contraseña"}
      </button>
    </form>
  );
}
