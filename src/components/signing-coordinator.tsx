"use client";

import { useState } from "react";
import { ActionForm, type FormState } from "@/components/action-form";
import type { SigningRequest } from "@/db";

const field = "mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand";
const SLOTS = [
  ["manana", "En la mañana"],
  ["tarde", "En la tarde"],
] as const;

/**
 * "Tu documento ya está listo para firma": el cliente propone hasta 3 opciones de día y franja,
 * dónde firmar y quiénes firman. El abogado confirma la fecha final en el panel.
 */
export function SigningCoordinator({
  reference,
  action,
  sent,
  scheduled,
  payFirstHref,
}: {
  reference: string;
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  sent: SigningRequest | null;
  scheduled: boolean;
  /** Si hay un pago pendiente, primero se paga y después se coordina la firma. */
  payFirstHref: string | null;
}) {
  const [mode, setMode] = useState<"oficina" | "visita">(sent?.mode ?? "oficina");
  const [open, setOpen] = useState(!sent);

  return (
    <div id="firma" className="mt-3 rounded-xl bg-emerald-50 p-4 text-emerald-950 ring-1 ring-emerald-200">
      <p className="font-semibold">✍️ Tu documento ya está listo para firma</p>
      {payFirstHref ? (
        <>
          <p className="mt-1">Para coordinar la firma, primero completa tu pago pendiente.</p>
          <a href={payFirstHref} className="mt-3 inline-block rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-black">
            Ir a pagar
          </a>
        </>
      ) : scheduled ? (
        <p className="mt-1">Ya confirmamos la fecha. Si necesitas cambiarla, escríbenos en los mensajes de esta solicitud.</p>
      ) : (
        <>
          <p className="mt-1">
            Se firma en persona ante notario. Dinos qué días te quedan bien a ti y a las demás personas que firman, y te confirmamos la fecha y la hora.
          </p>
          {sent && (
            <div className="mt-3 rounded-lg bg-white p-3 text-ink ring-1 ring-emerald-200">
              <p className="font-medium">Recibimos tus opciones. Tu abogado te confirma la fecha pronto.</p>
              <ul className="mt-1 list-inside list-disc text-ink-soft">
                {sent.options.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
              <p className="mt-1 text-ink-soft">
                {sent.mode === "oficina" ? "En nuestra oficina" : `En tu oficina o domicilio: ${sent.address ?? ""}`} · Firman: {sent.signers}
              </p>
              {!open && (
                <button type="button" onClick={() => setOpen(true)} className="mt-2 text-sm font-medium text-brand hover:underline">
                  Cambiar mis opciones
                </button>
              )}
            </div>
          )}
          {open && (
            <ActionForm action={action} submitLabel={sent ? "Actualizar opciones" : "Enviar mis opciones"} pendingLabel="Enviando…" className="mt-3 space-y-3 text-ink">
              <input type="hidden" name="reference" value={reference} />
              <fieldset>
                <legend className="text-sm font-medium">¿Dónde prefieres firmar?</legend>
                <div className="mt-1 flex flex-wrap gap-2 text-sm">
                  {(
                    [
                      ["oficina", "En nuestra oficina"],
                      ["visita", "Que el notario vaya a mi oficina o domicilio"],
                    ] as const
                  ).map(([v, l]) => (
                    <label key={v} className={`cursor-pointer rounded-lg px-3 py-2 ring-1 ${mode === v ? "bg-white ring-brand" : "bg-white/60 ring-line"}`}>
                      <input type="radio" name="mode" value={v} checked={mode === v} onChange={() => setMode(v)} className="mr-2" />
                      {l}
                    </label>
                  ))}
                </div>
              </fieldset>
              {mode === "visita" && (
                <label className="block text-sm">
                  <span className="font-medium">Dirección donde firmarían</span>
                  <input name="address" className={field} defaultValue={sent?.address ?? ""} placeholder="Ej.: 5a. avenida 10-20, zona 10, oficina 302" required />
                  <span className="mt-1 block text-xs text-emerald-900/80">La visita queda sujeta a la disponibilidad del notario; te lo confirmamos.</span>
                </label>
              )}
              <div>
                <p className="text-sm font-medium">Elige hasta 3 opciones de día</p>
                <div className="mt-1 grid gap-2 sm:grid-cols-3">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="rounded-lg bg-white p-2 ring-1 ring-line">
                      <input type="date" name={`day${i}`} className={field} required={i === 0} aria-label={`Opción ${i + 1}: día`} />
                      <select name={`slot${i}`} className={field} aria-label={`Opción ${i + 1}: horario`} defaultValue="manana">
                        {SLOTS.map(([v, l]) => (
                          <option key={v} value={v}>
                            {l}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
              <label className="block text-sm">
                <span className="font-medium">¿Quiénes firman?</span>
                <input name="signers" className={field} defaultValue={sent?.signers ?? ""} placeholder="Ej.: María López y Juan Pérez (2 socios)" required />
                <span className="mt-1 block text-xs text-emerald-900/80">Pon a todas las personas que deben firmar, para buscar un día en que puedan todas.</span>
              </label>
              <label className="block text-sm">
                <span className="font-medium">Algo que debamos saber (opcional)</span>
                <textarea name="note" rows={2} className={field} defaultValue={sent?.note ?? ""} placeholder="Ej.: uno de los socios está fuera del país hasta el 20." />
              </label>
              <p className="text-xs text-emerald-900/80">El día de la firma, cada persona debe llevar su DPI original y vigente (o pasaporte si es extranjera).</p>
            </ActionForm>
          )}
        </>
      )}
    </div>
  );
}
