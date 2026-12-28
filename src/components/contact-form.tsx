"use client";

import Link from "next/link";
import { startTransition, useActionState } from "react";
import { sendContact, type ContactState } from "@/app/(sitio)/contacto/actions";

const field = "mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-brand";

export function ContactForm({ topic }: { topic: "plan_medida" | "consulta" | "otro" }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContact, {});
  if (state.ok)
    return <p role="status" className="rounded-2xl bg-emerald-50 p-6 text-emerald-900 ring-1 ring-emerald-200">{state.ok}</p>;
  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      <label className="block text-sm">
        Nombre<input name="name" required className={field} autoComplete="name" />
      </label>
      <label className="block text-sm">
        Correo<input name="email" type="email" required className={field} autoComplete="email" />
      </label>
      <label className="block text-sm">
        Teléfono o WhatsApp (opcional)<input name="phone" className={field} autoComplete="tel" />
      </label>
      <label className="block text-sm">
        Empresa (opcional)<input name="company" className={field} autoComplete="organization" />
      </label>
      <label className="block text-sm sm:col-span-2">
        ¿De qué se trata?
        <select name="topic" defaultValue={topic} className={field}>
          <option value="plan_medida">Quiero un plan hecho a la medida</option>
          <option value="consulta">Tengo una consulta legal</option>
          <option value="otro">Otro tema</option>
        </select>
      </label>
      <label className="block text-sm sm:col-span-2">
        Mensaje
        <textarea
          name="message"
          rows={5}
          required
          className={field}
          placeholder={topic === "plan_medida" ? "Cuéntanos de tu empresa: a qué se dedica, cuántos contratos o trámites tienen al mes y qué te gustaría que incluya el plan." : "Cuéntanos en qué te podemos ayudar."}
        />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <label className="flex items-start gap-2 text-sm sm:col-span-2">
        <input type="checkbox" name="acceptPrivacy" required className="mt-0.5" />
        <span>
          Acepto la <Link href="/privacidad" className="text-brand underline">política de privacidad</Link>. Lo que nos cuentas es confidencial.
        </span>
      </label>
      {state.error && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-sm text-red-700 sm:col-span-2">{state.error}</p>}
      <div className="sm:col-span-2">
        <button disabled={pending} className="rounded-full bg-ink px-5 py-3 font-medium text-white hover:bg-black disabled:opacity-50">
          {pending ? "Enviando…" : "Enviar mensaje"}
        </button>
      </div>
    </form>
  );
}
