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
    <form action={action} className="grid items-start gap-5 lg:grid-cols-[1fr_400px]">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="answers" value={JSON.stringify(answers)} />

      <div className="space-y-5">
        {pricing.questions.length > 0 && (
          <fieldset className="rounded-[28px] bg-white p-6 sm:p-9">
            <legend className="sr-only">Cuéntanos sobre tu caso</legend>
            <p aria-hidden="true" className="text-2xl">Cuéntanos sobre tu caso</p>
            <div className="mt-6 space-y-7">
              {pricing.questions.map((q) => (
                <Question key={q.key} q={q} value={answers[q.key]} onChange={(v) => set(q.key, v)} />
              ))}
            </div>
          </fieldset>
        )}

        <fieldset className="rounded-[28px] bg-white p-6 sm:p-9">
          <legend className="sr-only">Tus datos de contacto</legend>
          <p aria-hidden="true" className="text-2xl">Tus datos de contacto</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field label="Nombre completo" name="contactName" error={fe.contactName} autoComplete="name" defaultValue={v.contactName} />
            <Field label="Empresa (opcional)" name="companyName" required={false} autoComplete="organization" defaultValue={v.companyName} />
            <Field label="Correo" name="contactEmail" type="email" error={fe.contactEmail} autoComplete="email" defaultValue={v.contactEmail} />
            <Field label="Teléfono o WhatsApp" name="contactPhone" type="tel" error={fe.contactPhone} autoComplete="tel" placeholder="+502 5555 5555" defaultValue={v.contactPhone} />
            <label className="sm:col-span-2">
              <span className="font-medium">¿Algo más que debamos saber? (opcional)</span>
              <textarea
                name="message"
                rows={3}
                maxLength={4000}
                defaultValue={v.message}
                className="mt-2 w-full rounded-2xl border border-line px-4 py-3 outline-none focus:border-brand"
              />
            </label>
          </div>
          <div className="mt-6 space-y-3">
            <Check name="acceptTerms" error={fe.acceptTerms}>
              Entiendo que el precio es indicativo y que un abogado revisará mi solicitud antes de iniciar.
            </Check>
            <Check name="acceptPrivacy" error={fe.acceptPrivacy}>
              <AcceptLegalLabel />
            </Check>
          </div>
        </fieldset>
      </div>

      {priceConfirmed && quote.status !== "incomplete" && (
        <a
          href="#cotizacion"
          className="fixed inset-x-3 bottom-3 z-10 flex items-center justify-between rounded-full border border-white/25 bg-ink px-6 py-3.5 text-white shadow-xl lg:hidden"
        >
          <span className="text-sm">{quote.status === "custom" ? "Cotización personalizada" : "Total de honorarios"}</span>
          <span className="font-semibold tabular-nums">
            {quote.status === "priced" ? formatMoney(quote.total, quote.currency) : "Ver →"}
          </span>
        </a>
      )}
      <aside id="cotizacion" className="scroll-mt-20 lg:sticky lg:top-24">
        <div className="rounded-[28px] bg-ink p-6 text-white sm:p-8">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl">Tu cotización</h3>
            {isDraft && !priceConfirmed && (
              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
                Precio de ejemplo
              </span>
            )}
          </div>

          {!priceConfirmed ? (
            <div className="mt-5">
              <p className="text-3xl font-light text-gold">Precio por confirmar</p>
              <p className="mt-3 text-white/75">
                Envíanos tu solicitud y un abogado te enviará la cotización exacta, con honorarios, tasas e impuestos por separado.
              </p>
            </div>
          ) : quote.status === "custom" ? (
            <div className="mt-5">
              <p className="text-3xl font-light text-gold">Cotización personalizada</p>
              <p className="mt-3 text-white/75">
                Por las características de tu caso, un abogado preparará una propuesta a la medida.
              </p>
              {pricing.indicativeNote && <p className="mt-2 text-white/75">{pricing.indicativeNote}</p>}
              {quote.customReasons.length > 0 && pricing.type !== "custom" && (
                <ul className="mt-2 list-disc pl-5 text-white/75">
                  {quote.customReasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <>
              <dl className="mt-5 space-y-2">
                {COMPONENT_KINDS.filter((k) => quote.subtotals[k]).map((k) => (
                  <div key={k} className="flex justify-between gap-4">
                    <dt className="text-white/70">{COMPONENT_KIND_LABELS[k]}</dt>
                    <dd className="tabular-nums">{formatMoney(quote.subtotals[k]!, quote.currency)}</dd>
                  </div>
                ))}
                {quote.tax > 0 && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-white/70">
                      {quote.taxLabel} ({Math.round(quote.taxRate * 100)}%)
                    </dt>
                    <dd className="tabular-nums">{formatMoney(quote.tax, quote.currency)}</dd>
                  </div>
                )}
              </dl>
              <div className="mt-5 border-t border-white/20 pt-5">
                <span className="block text-white/70">Total de honorarios</span>
                <span className="mt-1 block text-5xl font-light tabular-nums text-gold">
                  {quote.status === "incomplete" ? "—" : formatMoney(quote.total, quote.currency)}
                </span>
              </div>
              {quote.status === "incomplete" && (
                <p className="mt-2 text-white/70">Responde las preguntas para ver tu precio.</p>
              )}
              <p className="mt-4 text-sm leading-relaxed text-white/70">
                Los costos oficiales (timbres, registros, tasas) se pagan aparte, al costo. Están en la sección «Lo que pagas».
              </p>
              {pricing.indicativeNote && (
                <p className="mt-3 rounded-2xl bg-white/10 px-4 py-3 text-sm leading-relaxed">{pricing.indicativeNote}</p>
              )}
            </>
          )}

          {state.needsAccount && (
            <div role="alert" className="mt-5 rounded-2xl bg-white p-5 text-ink">
              <p className="font-medium">Crea tu cuenta para continuar</p>
              <p className="mt-1 text-ink-soft">
                Con tu cuenta llenas tus datos, pagas y ves en qué fase va tu trámite. Toma un minuto.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={`/registro?next=/servicios/${slug}`} className="rounded-full bg-ink px-4 py-2 font-medium text-white">
                  Crear cuenta
                </a>
                <a href={`/ingresar?next=/servicios/${slug}`} className="rounded-full px-4 py-2 font-medium text-brand ring-1 ring-line">
                  Ya tengo cuenta
                </a>
              </div>
            </div>
          )}
          {state.error && (
            <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-4 text-red-700">
              {state.error}
            </p>
          )}
          <button
            type="submit"
            disabled={pending || quote.status === "incomplete"}
            className="mt-6 w-full rounded-full bg-gold px-5 py-3.5 text-lg font-medium text-ink hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {pending
              ? "Enviando…"
              : !priceConfirmed
                ? "Solicitar cotización"
                : quote.status === "custom"
                  ? "Cotizar"
                  : "Continuar"}
          </button>
          <p className="mt-4 text-center text-sm leading-relaxed text-white/70">
            {priceConfirmed && quote.status === "priced"
              ? "No pagas nada todavía. Llenas tus datos, un abogado te contacta en menos de 24 horas para confirmar tu caso y el precio, y después pagas."
              : "No se te cobra nada todavía. Si aceptas la propuesta, tu abogado te dice cómo pagar."}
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
    <span className="block text-lg font-medium">
      {q.label}
      {!q.required && <span className="font-normal text-ink-soft"> (opcional)</span>}
    </span>
  );
  const help = q.help ? <span className="mt-1 block text-sm text-ink-soft">{q.help}</span> : null;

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
                className={`rounded-2xl border px-5 py-3.5 text-left transition ${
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
                className={`min-w-24 rounded-full border px-5 py-2.5 transition ${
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
      className: "mt-2 w-full rounded-2xl border border-line px-4 py-3 outline-none focus:border-brand",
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
        className="mt-2 w-40 rounded-2xl border border-line px-4 py-3 tabular-nums outline-none focus:border-brand"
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
      <span className="font-medium">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        defaultValue={defaultValue}
        aria-invalid={!!error}
        className={`mt-2 w-full rounded-2xl border px-4 py-3 outline-none focus:border-brand ${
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
      <input type="checkbox" name={name} required className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-brand)]" />
      <span className={error ? "text-red-700" : "text-ink-soft"}>{children}</span>
    </label>
  );
}
