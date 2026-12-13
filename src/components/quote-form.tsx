"use client";

import { useActionState, useMemo, useState } from "react";
import { computeQuote, formatMoney } from "@/lib/quote/engine";
import {
  COMPONENT_KIND_LABELS,
  COMPONENT_KINDS,
  type Answers,
  type PricingConfig,
  type PricingQuestion,
} from "@/lib/quote/types";
import { submitRequest, type SubmitState } from "@/app/(sitio)/servicios/[slug]/actions";
import { AcceptLegalLabel } from "@/components/legal-doc";

export function QuoteForm({
  slug,
  pricing,
  isDraft,
  priceConfirmed,
}: {
  slug: string;
  pricing: PricingConfig;
  isDraft: boolean;
  priceConfirmed: boolean;
}) {
  const [answers, setAnswers] = useState<Answers>({});
  const quote = useMemo(() => computeQuote(pricing, answers), [pricing, answers]);
  const [state, action, pending] = useActionState<SubmitState, FormData>(submitRequest, {});
  const fe = state.fieldErrors ?? {};
  const v = state.values ?? {};

  const set = (key: string, value: Answers[string] | undefined) =>
    setAnswers((a) => {
      const next = { ...a };
      if (value === undefined || value === "") delete next[key];
      else next[key] = value;
      return next;
    });

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="answers" value={JSON.stringify(answers)} />

      <div className="space-y-8">
        {pricing.questions.length > 0 && (
          <fieldset className="rounded-2xl border border-line p-6">
            <legend className="px-2 text-sm font-semibold">1. Cuéntanos sobre tu caso</legend>
            <div className="space-y-6">
              {pricing.questions.map((q) => (
                <Question key={q.key} q={q} value={answers[q.key]} onChange={(v) => set(q.key, v)} />
              ))}
            </div>
          </fieldset>
        )}

        <fieldset className="rounded-2xl border border-line p-6">
          <legend className="px-2 text-sm font-semibold">
            {pricing.questions.length > 0 ? "2." : "1."} Tus datos de contacto
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nombre completo" name="contactName" error={fe.contactName} autoComplete="name" defaultValue={v.contactName} />
            <Field label="Empresa (opcional)" name="companyName" required={false} autoComplete="organization" defaultValue={v.companyName} />
            <Field label="Correo" name="contactEmail" type="email" error={fe.contactEmail} autoComplete="email" defaultValue={v.contactEmail} />
            <Field label="Teléfono o WhatsApp" name="contactPhone" type="tel" error={fe.contactPhone} autoComplete="tel" placeholder="+502 5555 5555" defaultValue={v.contactPhone} />
            <label className="sm:col-span-2">
              <span className="text-sm font-medium">¿Algo más que debamos saber? (opcional)</span>
              <textarea
                name="message"
                rows={3}
                maxLength={4000}
                defaultValue={v.message}
                className="mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 outline-none focus:border-brand"
              />
            </label>
          </div>
          <div className="mt-5 space-y-2 text-sm">
            <Check name="acceptTerms" error={fe.acceptTerms}>
              Entiendo que el precio es indicativo y que un abogado revisará mi solicitud antes de iniciar.
            </Check>
            <Check name="acceptPrivacy" error={fe.acceptPrivacy}>
              <AcceptLegalLabel /> Mis datos se tratan de forma confidencial para atender esta solicitud.
            </Check>
          </div>
        </fieldset>
      </div>

      {priceConfirmed && quote.status !== "incomplete" && (
        <a
          href="#cotizacion"
          className="fixed inset-x-3 bottom-3 z-10 flex items-center justify-between rounded-2xl bg-ink px-5 py-3.5 text-white shadow-xl lg:hidden"
        >
          <span className="text-sm">{quote.status === "custom" ? "Cotización personalizada" : "Total de honorarios"}</span>
          <span className="font-semibold tabular-nums">
            {quote.status === "priced" ? formatMoney(quote.total, quote.currency) : "Ver →"}
          </span>
        </a>
      )}
      <aside id="cotizacion" className="scroll-mt-20 lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-2xl border border-line bg-paper p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Tu cotización</h2>
            {isDraft && !priceConfirmed && (
              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
                Precio de ejemplo
              </span>
            )}
          </div>

          {!priceConfirmed ? (
            <div className="mt-4 rounded-xl bg-white p-4 text-sm">
              <p className="font-medium">Precio por confirmar</p>
              <p className="mt-1 text-ink-soft">
                Envíanos tu solicitud y un abogado te enviará la cotización exacta, con honorarios, tasas e impuestos por separado.
              </p>
            </div>
          ) : quote.status === "custom" ? (
            <div className="mt-4 rounded-xl bg-white p-4 text-sm">
              <p className="font-medium">Cotización personalizada</p>
              <p className="mt-1 text-ink-soft">
                Por las características de tu caso, un abogado preparará una propuesta a la medida.
              </p>
              {pricing.indicativeNote && <p className="mt-2 text-ink-soft">{pricing.indicativeNote}</p>}
              {quote.customReasons.length > 0 && pricing.type !== "custom" && (
                <ul className="mt-2 list-disc pl-5 text-ink-soft">
                  {quote.customReasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <>
              <dl className="mt-4 space-y-2 text-sm">
                {COMPONENT_KINDS.filter((k) => quote.subtotals[k]).map((k) => (
                  <div key={k} className="flex justify-between gap-4">
                    <dt className="text-ink-soft">{COMPONENT_KIND_LABELS[k]}</dt>
                    <dd className="tabular-nums">{formatMoney(quote.subtotals[k]!, quote.currency)}</dd>
                  </div>
                ))}
                {quote.tax > 0 && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-ink-soft">
                      {quote.taxLabel} ({Math.round(quote.taxRate * 100)}%)
                    </dt>
                    <dd className="tabular-nums">{formatMoney(quote.tax, quote.currency)}</dd>
                  </div>
                )}
              </dl>
              <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
                <span className="font-medium">Total de honorarios</span>
                <span className="text-2xl font-semibold tabular-nums">
                  {quote.status === "incomplete" ? "—" : formatMoney(quote.total, quote.currency)}
                </span>
              </div>
              {quote.status === "incomplete" && (
                <p className="mt-2 text-xs text-ink-soft">Responde las preguntas para ver tu precio.</p>
              )}
              <p className="mt-3 text-xs leading-relaxed text-ink-soft">
                Los costos oficiales (timbres, registros, tasas) se pagan aparte, al costo. Están en la sección "Lo que pagas".
              </p>
              {pricing.indicativeNote && (
                <p className="mt-2 rounded-lg bg-white px-3 py-2 text-xs leading-relaxed text-ink ring-1 ring-line">{pricing.indicativeNote}</p>
              )}
            </>
          )}

          {state.needsAccount && (
            <div role="alert" className="mt-4 rounded-xl bg-white p-4 text-sm ring-1 ring-brand/30">
              <p className="font-medium">Crea tu cuenta para continuar</p>
              <p className="mt-1 text-ink-soft">
                Con tu cuenta llenas tus datos, pagas y ves en qué fase va tu trámite. Toma un minuto.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={`/registro?next=/servicios/${slug}`} className="rounded-lg bg-ink px-3.5 py-2 font-medium text-white">
                  Crear cuenta
                </a>
                <a href={`/ingresar?next=/servicios/${slug}`} className="rounded-lg px-3.5 py-2 font-medium text-brand ring-1 ring-line">
                  Ya tengo cuenta
                </a>
              </div>
            </div>
          )}
          {state.error && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {state.error}
            </p>
          )}
          <button
            type="submit"
            disabled={pending || quote.status === "incomplete"}
            className="mt-5 w-full rounded-sm bg-ink px-5 py-3 font-medium text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-40"
          >
            {pending
              ? "Enviando…"
              : !priceConfirmed
                ? "Solicitar cotización"
                : quote.status === "custom"
                  ? "Solicitar propuesta"
                  : "Continuar"}
          </button>
          <p className="mt-2 text-center text-xs text-ink-soft">
            {priceConfirmed && quote.status === "priced"
              ? "Primero llenas tus datos y luego pagas con tarjeta: todo de una vez, en cuotas o 50 % ahora y 50 % al recibir."
              : "No se te cobra nada todavía. Si aceptas la propuesta, pagas con tarjeta desde tu portal."}
          </p>
        </div>
      </aside>
    </form>
  );
}

function Question({
  q,
  value,
  onChange,
}: {
  q: PricingQuestion;
  value: Answers[string] | undefined;
  onChange: (v: Answers[string] | undefined) => void;
}) {
  const id = `q-${q.key}`;
  const label = (
    <span className="block text-sm font-medium">
      {q.label}
      {!q.required && <span className="font-normal text-ink-soft"> (opcional)</span>}
    </span>
  );
  const help = q.help ? <span className="mt-1 block text-xs text-ink-soft">{q.help}</span> : null;

  if (q.type === "select") {
    return (
      <div role="radiogroup" aria-labelledby={id}>
        <span id={id}>{label}</span>
        {help}
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {q.options.map((o) => {
            const active = value === o.value;
            return (
              <button
                type="button"
                role="radio"
                aria-checked={active}
                key={o.value}
                onClick={() => onChange(o.value)}
                className={`rounded-xl border px-4 py-3 text-left text-sm transition ${
                  active ? "border-brand bg-brand-soft font-medium text-brand-dark" : "border-line hover:border-ink/30"
                }`}
              >
                {o.label}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (q.type === "boolean") {
    return (
      <div role="radiogroup" aria-labelledby={id}>
        <span id={id}>{label}</span>
        {help}
        <div className="mt-2 flex gap-2">
          {[
            { v: true, l: "Sí" },
            { v: false, l: "No" },
          ].map((o) => {
            const active = value === o.v;
            return (
              <button
                type="button"
                role="radio"
                aria-checked={active}
                key={o.l}
                onClick={() => onChange(o.v)}
                className={`min-w-20 rounded-xl border px-4 py-2.5 text-sm transition ${
                  active ? "border-brand bg-brand-soft font-medium text-brand-dark" : "border-line hover:border-ink/30"
                }`}
              >
                {o.l}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (q.type === "text") {
    const common = {
      id,
      value: typeof value === "string" ? value : "",
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
      maxLength: 4000,
      className: "mt-2 w-full rounded-xl border border-line px-3 py-2.5 outline-none focus:border-brand",
    };
    return (
      <label htmlFor={id} className="block">
        {label}
        {help}
        {q.multiline ? <textarea rows={4} {...common} /> : <input type="text" {...common} />}
      </label>
    );
  }

  return (
    <label htmlFor={id} className="block">
      {label}
      {help}
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={q.min}
        max={q.max}
        step={1}
        value={typeof value === "number" ? value : ""}
        onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))}
        className="mt-2 w-40 rounded-xl border border-line px-3 py-2.5 tabular-nums outline-none focus:border-brand"
      />
    </label>
  );
}

function Field({
  label,
  name,
  type = "text",
  required = true,
  error,
  autoComplete,
  placeholder,
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  error?: string;
  autoComplete?: string;
  placeholder?: string;
  defaultValue?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        defaultValue={defaultValue}
        aria-invalid={!!error}
        className={`mt-1.5 w-full rounded-xl border px-3 py-2.5 outline-none focus:border-brand ${
          error ? "border-red-400" : "border-line"
        }`}
      />
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

function Check({ name, error, children }: { name: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="flex items-start gap-2.5">
      <input type="checkbox" name={name} required className="mt-0.5 h-4 w-4 accent-[var(--color-brand)]" />
      <span className={error ? "text-red-700" : "text-ink-soft"}>{children}</span>
    </label>
  );
}
