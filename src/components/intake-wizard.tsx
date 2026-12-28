"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  saveIntake,
  uploadIntakeFile,
  type SaveResult,
} from "@/app/(sitio)/portal/solicitudes/[reference]/requisitos/actions";
import { isVisible, validateStep } from "@/lib/intake/logic";
import {
  UNSURE,
  type Field,
  type FileRef,
  type IntakeAnswers,
  type IntakeForm,
  type IntakeValue,
} from "@/lib/intake/types";

type Props = {
  reference: string;
  form: IntakeForm;
  initial: IntakeAnswers;
  initialWantsCall: boolean;
  submitted: boolean;
  /** Falta pagar: el botón final dice "Continuar al pago". */
  payNext?: boolean;
  /** Lo que el abogado pidió corregir. */
  reviewNote?: string | null;
};

const MAX = 10 * 1024 * 1024;
const fmtQ = (n: number) =>
  `Q ${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const inputCls =
  "mt-1.5 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 disabled:bg-paper";

export function IntakeWizard({
  reference,
  form,
  initial,
  initialWantsCall,
  submitted,
  payNext = false,
  reviewNote = null,
}: Props) {
  const router = useRouter();
  const [answers, setAnswers] = useState<IntakeAnswers>(initial);
  const [stepIdx, setStepIdx] = useState(0);
  // Pasos que la persona ya intentó completar: solo ahí se muestran los errores, y se recalculan en vivo.
  const [attempted, setAttempted] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const [wantsCall, setWantsCall] = useState(initialWantsCall);
  const [result, setResult] = useState<SaveResult | null>(null);
  const [pending, start] = useTransition();
  const top = useRef<HTMLDivElement>(null);

  const isReview = stepIdx === form.steps.length;
  const step = form.steps[stepIdx];
  const stepAnswers = (key: string) => (answers[key] as IntakeAnswers) ?? {};
  // Actualizaciones funcionales: dos archivos que terminan de subir a la vez no se pisan.
  const updateStep = (key: string, u: Updater) =>
    setAnswers((a) => ({ ...a, [key]: u((a[key] as IntakeAnswers) ?? {}) }));

  const go = (i: number) => {
    setStepIdx(i);
    setResult(null);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const save = (opts: {
    submit?: boolean;
    callNow?: boolean;
    then?: () => void;
  }) =>
    start(async () => {
      const res = await saveIntake(reference, answers, {
        submit: !!opts.submit,
        consent,
        wantsCall: opts.callNow ? true : wantsCall,
        callNow: opts.callNow,
      });
      setResult(res);
      if (res.errors) setAttempted(form.steps.map((s) => s.key));
      if (opts.callNow && res.ok) setWantsCall(true);
      if (res.submitted) {
        router.push((res.next ?? `/portal/solicitudes/${reference}?requisitos=1`) as never);
        return;
      }
      if (res.ok) opts.then?.();
    });

  const next = () => {
    setAttempted((a) => (a.includes(step.key) ? a : [...a, step.key]));
    // Se puede avanzar con datos pendientes: se guardan y se marcan; solo el envío final exige todo.
    save({ then: () => go(stepIdx + 1) });
  };

  const stepDone = (i: number) =>
    Object.keys(validateStep(form.steps[i], stepAnswers(form.steps[i].key), answers))
      .length === 0;
  const allDone = form.steps.every((_, i) => stepDone(i));

  return (
    <div ref={top} className="scroll-mt-24">
      {reviewNote && (
        <div className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-950 ring-1 ring-amber-200">
          <p className="font-semibold">Tu abogado necesita que completes o corrijas esto:</p>
          <p className="mt-1 whitespace-pre-wrap">{reviewNote}</p>
          <p className="mt-2 text-amber-900">Corrige los pasos que hagan falta y vuelve a enviar.</p>
        </div>
      )}
      {payNext && !submitted && (
        <ol className="mt-4 flex flex-wrap gap-2 text-xs font-medium">
          <li className="rounded-full bg-ink px-3 py-1 text-white">1. Tus datos</li>
          <li className="rounded-full bg-paper px-3 py-1 text-ink-soft ring-1 ring-line">2. Pago</li>
          <li className="rounded-full bg-paper px-3 py-1 text-ink-soft ring-1 ring-line">3. Seguimiento en tu portal</li>
        </ol>
      )}
      {submitted && !reviewNote && (
        <p className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900 ring-1 ring-emerald-200">
          Ya enviaste estos datos. Si cambias algo, vuelve a enviarlos y le
          avisamos al abogado.
        </p>
      )}

      <div
        className={`mt-6 rounded-2xl p-4 text-sm sm:flex sm:items-center sm:justify-between sm:gap-4 ${
          form.callFirst ? "bg-ink text-white sm:p-5" : "border border-gold/40 bg-gold/5"
        }`}
      >
        <p>
          <span className={form.callFirst ? "text-base font-semibold" : "font-medium"}>
            {form.callFirst ? "¿Prefieres contárselo a un abogado?" : "¿No sabes qué necesitas o algo te confunde?"}
          </span>{" "}
          <span className={form.callFirst ? "block text-white/80" : "text-ink-soft"}>
            {form.callFirst
              ? "Te llamamos y empezamos por ahí. Si te notificaron algo con fecha límite, pídelo ahora."
              : "Un abogado te llama y lo completamos juntos."}
          </span>
        </p>
        <button
          type="button"
          disabled={pending || wantsCall}
          onClick={() => save({ callNow: true })}
          className={`mt-3 shrink-0 rounded-xl px-3 py-2 font-medium disabled:opacity-60 sm:mt-0 ${
            form.callFirst ? "bg-white text-ink hover:bg-paper" : "border border-ink hover:bg-white"
          }`}
        >
          {wantsCall ? "Ya pediste la llamada" : form.callFirst ? "Hablar con un abogado ahora" : "Quiero que me llamen"}
        </button>
      </div>

      <ol
        className="mt-6 flex gap-2 overflow-x-auto pb-1 text-sm sm:flex-wrap sm:overflow-visible"
        aria-label="Pasos"
      >
        {[...form.steps.map((s) => s.title), "Revisar y enviar"].map(
          (title, i) => {
            const done = i < form.steps.length && stepDone(i);
            const current = i === stepIdx;
            return (
              <li key={title} className="shrink-0">
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={current ? "step" : undefined}
                  className={`flex items-center gap-2 rounded-full px-3 py-1.5 ring-1 ${
                    current
                      ? "bg-ink text-white ring-ink"
                      : "bg-white ring-line hover:bg-paper"
                  }`}
                >
                  <span
                    className={`grid h-5 w-5 place-items-center rounded-full text-xs ${
                      current
                        ? "bg-white text-ink"
                        : done
                          ? "bg-emerald-600 text-white"
                          : "bg-paper text-ink-soft"
                    }`}
                  >
                    {done ? "✓" : i + 1}
                  </span>
                  {title}
                </button>
              </li>
            );
          },
        )}
      </ol>

      <section className="mt-6 rounded-2xl border border-line bg-white p-5 sm:p-6">
        {!isReview ? (
          <>
            <h2 className="text-lg font-semibold">{step.title}</h2>
            {step.intro && (
              <p className="mt-1 text-sm text-ink-soft">{step.intro}</p>
            )}
            <div className="mt-5 space-y-5">
              <Fields
                fields={step.fields}
                scope={stepAnswers(step.key)}
                onChange={(u) => updateStep(step.key, u)}
                errors={
                  attempted.includes(step.key)
                    ? validateStep(step, stepAnswers(step.key), answers)
                    : {}
                }
                path=""
                reference={reference}
                root={answers}
              />
            </div>
          </>
        ) : (
          <Review form={form} stepDone={stepDone} go={go} />
        )}

        {isReview && (
          <div className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-brand"
              />
              <span>
                <span className="font-medium">
                  Acepto compartir esta información con la firma
                </span>{" "}
                para que preparen mi trámite. Si incluí datos o documentos de
                otras personas (socios, administradores, contador), confirmo que
                me autorizaron a compartirlos. La firma guarda confidencialidad
                sobre todo lo que compartes.
              </span>
            </label>
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={wantsCall}
                onChange={(e) => setWantsCall(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-brand"
              />
              <span>Prefiero que un abogado me llame antes de seguir.</span>
            </label>
            <p className="text-xs text-ink-soft">
              No nos envíes información confidencial de otras personas que no
              sea necesaria para el trámite. Solo tú y la firma pueden ver estos
              datos.
            </p>
          </div>
        )}

        {result?.error && (
          <p
            role="alert"
            className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-800"
          >
            {result.error}
          </p>
        )}
        {result?.ok && !pending && (
          <p
            role="status"
            className="mt-5 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800"
          >
            {result.ok}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-5">
          {stepIdx > 0 && (
            <button
              type="button"
              onClick={() => go(stepIdx - 1)}
              className="rounded-xl px-4 py-2 text-sm font-medium ring-1 ring-line hover:bg-paper"
            >
              Atrás
            </button>
          )}
          {!isReview ? (
            <button
              type="button"
              disabled={pending}
              onClick={next}
              className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {pending ? "Guardando…" : "Guardar y continuar"}
            </button>
          ) : (
            <button
              type="button"
              disabled={pending || !consent}
              onClick={() => save({ submit: true })}
              className="rounded-full bg-brand px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {pending
                ? "Enviando…"
                : submitted || reviewNote
                  ? "Volver a enviar"
                  : payNext
                    ? "Enviar y continuar al pago"
                    : "Enviar al abogado"}
            </button>
          )}
          <button
            type="button"
            disabled={pending}
            onClick={() => save({})}
            className="text-sm font-medium text-brand hover:underline disabled:opacity-50"
          >
            Guardar y seguir después
          </button>
          {isReview && !allDone && (
            <span className="text-xs text-ink-soft">
              Completa los pasos pendientes o marca &quot;No sé&quot; donde
              aplique.
            </span>
          )}
        </div>
      </section>
    </div>
  );
}

function Review({
  form,
  stepDone,
  go,
}: {
  form: IntakeForm;
  stepDone: (i: number) => boolean;
  go: (i: number) => void;
}) {
  return (
    <>
      <h2 className="text-lg font-semibold">Revisar y enviar</h2>
      <p className="mt-1 text-sm text-ink-soft">
        Revisa que todo esté completo. Puedes volver a cualquier paso. Al recibir tus datos, un abogado se pondrá en contacto contigo.
      </p>
      <ul className="mt-4 divide-y divide-line rounded-xl border border-line text-sm">
        {form.steps.map((s, i) => (
          <li
            key={s.key}
            className="flex items-center justify-between gap-3 px-4 py-3"
          >
            <span className="flex items-center gap-2">
              <span
                className={stepDone(i) ? "text-emerald-700" : "text-amber-700"}
              >
                {stepDone(i) ? "✓" : "•"}
              </span>
              {s.title}
            </span>
            <button
              type="button"
              onClick={() => go(i)}
              className="text-brand hover:underline"
            >
              {stepDone(i) ? "Ver" : "Completar"}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

type Updater = (prev: IntakeAnswers) => IntakeAnswers;

type FieldsProps = {
  fields: Field[];
  scope: IntakeAnswers;
  parent?: IntakeAnswers;
  onChange: (u: Updater) => void;
  errors: Record<string, string>;
  path: string;
  reference: string;
  root: IntakeAnswers;
};

function Fields({
  fields,
  scope,
  parent,
  onChange,
  errors,
  path,
  reference,
  root,
}: FieldsProps) {
  const update = (
    key: string,
    fn: (prev: IntakeValue | undefined) => IntakeValue | undefined,
  ) =>
    onChange((prev) => {
      const out = { ...prev };
      const v = fn(prev[key]);
      if (v === undefined || v === "" || v === null) delete out[key];
      else out[key] = v;
      return out;
    });
  const set = (key: string, v: IntakeValue | undefined) => update(key, () => v);
  const list = (v: IntakeValue | undefined) =>
    Array.isArray(v) ? (v as IntakeAnswers[]) : [];
  return (
    <>
      {fields.map((f) => {
        if (!isVisible(f, scope, parent, root)) return null;
        const p = path ? `${path}.${f.key}` : f.key;
        if (f.kind === "info") return <Info key={f.key} field={f} />;
        if (f.kind === "group") {
          const items = Array.isArray(scope[f.key])
            ? (scope[f.key] as IntakeAnswers[])
            : [];
          const canAdd = items.length < (f.max ?? 20);
          return (
            <fieldset key={f.key} className="space-y-3">
              <legend className="text-sm font-medium">{f.label}</legend>
              {f.help && <p className="text-xs text-ink-soft">{f.help}</p>}
              {items.map((it, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-line bg-paper/60 p-4"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">
                      {f.itemLabel} {i + 1}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        update(f.key, (prev) =>
                          list(prev).filter((_, j) => j !== i),
                        )
                      }
                      className="text-xs text-red-700 hover:underline"
                    >
                      Quitar
                    </button>
                  </div>
                  <div className="mt-3 space-y-4">
                    <Fields
                      fields={f.fields}
                      scope={it}
                      parent={scope}
                      onChange={(u) =>
                        update(f.key, (prev) =>
                          list(prev).map((x, j) => (j === i ? u(x ?? {}) : x)),
                        )
                      }
                      errors={errors}
                      path={`${p}.${i}`}
                      reference={reference}
                      root={root}
                    />
                  </div>
                </div>
              ))}
              {canAdd && (
                <button
                  type="button"
                  onClick={() => update(f.key, (prev) => [...list(prev), {}])}
                  className="rounded-xl border border-dashed border-ink-soft/50 px-3 py-2 text-sm font-medium hover:bg-paper"
                >
                  + Agregar {f.itemLabel.toLowerCase()}
                </button>
              )}
              {errors[p] && <p className="text-sm text-red-700">{errors[p]}</p>}
            </fieldset>
          );
        }
        const unsure = f.unsure && scope[f.key + UNSURE] === true;
        const id = `f-${p}`;
        return (
          <div key={f.key} className={unsure ? "opacity-70" : undefined}>
            {f.kind !== "choice" && (
              <label htmlFor={id} className="text-sm font-medium">
                {f.label}
                {f.required && !unsure && (
                  <span className="text-red-700"> *</span>
                )}
              </label>
            )}
            {f.kind === "choice" ? (
              <Choice
                field={f}
                id={id}
                value={scope[f.key]}
                onChange={(v) => set(f.key, v)}
                required={!!f.required && !unsure}
              />
            ) : f.kind === "file" ? (
              <FileInput
                id={id}
                value={scope[f.key] as FileRef | undefined}
                onChange={(v) => set(f.key, v)}
                reference={reference}
              />
            ) : f.kind === "money" || f.kind === "number" ? (
              <NumberInput
                field={f}
                id={id}
                value={scope[f.key]}
                onChange={(v) => set(f.key, v)}
              />
            ) : f.kind === "textarea" ? (
              <textarea
                id={id}
                rows={3}
                className={inputCls}
                placeholder={f.placeholder}
                value={(scope[f.key] as string) ?? ""}
                onChange={(e) => set(f.key, e.target.value)}
                maxLength={4000}
              />
            ) : (
              <input
                id={id}
                type={f.kind}
                className={inputCls}
                placeholder={f.placeholder}
                value={(scope[f.key] as string) ?? ""}
                onChange={(e) => set(f.key, e.target.value)}
                maxLength={4000}
              />
            )}
            {f.help && <p className="mt-1 text-xs text-ink-soft">{f.help}</p>}
            {f.unsure && (
              <label className="mt-2 inline-flex items-center gap-2 text-xs text-ink-soft">
                <input
                  type="checkbox"
                  className="h-3.5 w-3.5 accent-gold"
                  checked={!!unsure}
                  onChange={(e) =>
                    set(f.key + UNSURE, e.target.checked || undefined)
                  }
                />
                No sé, quiero que un abogado me ayude con esto
              </label>
            )}
            {errors[p] && !unsure && (
              <p className="mt-1 text-sm text-red-700">{errors[p]}</p>
            )}
          </div>
        );
      })}
    </>
  );
}

function Info({ field }: { field: Extract<Field, { kind: "info" }> }) {
  return (
    <div className="rounded-xl bg-brand-soft/60 p-4 text-sm">
      <p className="font-medium">{field.title}</p>
      {field.body && <p className="mt-1 text-ink-soft">{field.body}</p>}
      {field.table && (
        <>
          {/* En celular, una tarjeta por fila; en pantallas anchas, tabla. */}
          <div className="mt-3 space-y-2 sm:hidden">
            {field.table.rows.map((r) => (
              <div key={r[0]} className="rounded-lg bg-white/70 p-3 text-xs">
                <p className="font-semibold">{r[0]}</p>
                {r.slice(1).map((c, i) => (
                  <p key={i} className="mt-1.5">
                    <span className="font-medium text-ink">
                      {field.table!.head[i + 1]}:{" "}
                    </span>
                    <span className="text-ink-soft">{c}</span>
                  </p>
                ))}
              </div>
            ))}
          </div>
          <div className="mt-3 hidden sm:block">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line">
                  {field.table.head.map((h) => (
                    <th key={h} className="py-2 pr-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {field.table.rows.map((r) => (
                  <tr
                    key={r[0]}
                    className="border-b border-line/60 align-top last:border-0"
                  >
                    {r.map((c, i) => (
                      <td
                        key={i}
                        className={`py-2 pr-3 ${i === 0 ? "font-medium" : "text-ink-soft"}`}
                      >
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {field.source && (
        <p className="mt-2 text-[11px] text-ink-soft">Fuente: {field.source}</p>
      )}
    </div>
  );
}

function Choice({
  field,
  id,
  value,
  onChange,
  required,
}: {
  field: Extract<Field, { kind: "choice" }>;
  id: string;
  value: IntakeValue | undefined;
  onChange: (v: IntakeValue | undefined) => void;
  required: boolean;
}) {
  const selected = Array.isArray(value)
    ? (value as string[])
    : typeof value === "string"
      ? [value]
      : [];
  const toggle = (v: string) => {
    if (!field.multiple) return onChange(v);
    const next = selected.includes(v)
      ? selected.filter((x) => x !== v)
      : [...selected, v];
    onChange(next.length ? next : undefined);
  };
  return (
    <fieldset>
      <legend className="text-sm font-medium">
        {field.label}
        {required && <span className="text-red-700"> *</span>}
      </legend>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {field.options.map((o) => {
          const on = selected.includes(o.value);
          return (
            <label
              key={o.value}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm ${on ? "border-brand bg-brand-soft/50" : "border-line hover:bg-paper"}`}
            >
              <input
                type={field.multiple ? "checkbox" : "radio"}
                name={id}
                checked={on}
                onChange={() => toggle(o.value)}
                className="mt-0.5 h-4 w-4 accent-brand"
              />
              <span>
                <span className="font-medium">{o.label}</span>
                {o.help && (
                  <span className="mt-0.5 block text-xs text-ink-soft">
                    {o.help}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function NumberInput({
  field,
  id,
  value,
  onChange,
}: {
  field: Extract<Field, { kind: "money" | "number" }>;
  id: string;
  value: IntakeValue | undefined;
  onChange: (v: IntakeValue | undefined) => void;
}) {
  // Se guarda lo que la persona escribe para no perder comas o puntos a medio escribir.
  const [text, setText] = useState(
    typeof value === "number" ? String(value) : "",
  );
  const [last, setLast] = useState(value);
  if (last !== value) {
    setLast(value);
    if (typeof value === "number" && Number(text.replace(/,/g, "")) !== value)
      setText(String(value));
    if (value === undefined && text !== "") setText("");
  }
  const suggested = field.kind === "money" ? field.suggested : undefined;
  return (
    <>
      <div className="relative">
        {field.kind === "money" && (
          <span className="pointer-events-none absolute left-3 top-[calc(50%+3px)] -translate-y-1/2 text-sm text-ink-soft">
            Q
          </span>
        )}
        <input
          id={id}
          inputMode="decimal"
          className={`${inputCls} ${field.kind === "money" ? "pl-7" : ""} ${field.kind === "number" && field.suffix ? "pr-8" : ""}`}
          value={text}
          onChange={(e) => {
            const t = e.target.value;
            setText(t);
            const n = Number(t.replace(/,/g, ""));
            onChange(t.trim() === "" ? undefined : Number.isFinite(n) ? n : t);
          }}
        />
        {field.kind === "number" && field.suffix && (
          <span className="pointer-events-none absolute right-3 top-[calc(50%+3px)] -translate-y-1/2 text-sm text-ink-soft">
            {field.suffix}
          </span>
        )}
      </div>
      {suggested !== undefined && value !== suggested && (
        <button
          type="button"
          onClick={() => onChange(suggested)}
          className="mt-1.5 text-xs font-medium text-brand hover:underline"
        >
          Usar lo recomendado: {fmtQ(suggested)}
        </button>
      )}
    </>
  );
}

function FileInput({
  id,
  value,
  onChange,
  reference,
}: {
  id: string;
  value?: FileRef;
  onChange: (v: FileRef | undefined) => void;
  reference: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX) return setError("El archivo pesa más de 10 MB.");
    setBusy(true);
    setError(null);
    const fd = new FormData();
    fd.set("reference", reference);
    fd.set("file", file);
    try {
      const res = await uploadIntakeFile(fd);
      if (res.file) onChange(res.file);
      else setError(res.error ?? "No se pudo subir.");
    } catch {
      setError("No se pudo subir. Intenta de nuevo.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mt-1.5">
      {value ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm">
          <span className="text-emerald-700">✓</span>
          <a
            href={`/portal/documentos/${value.id}`}
            className="min-w-0 truncate font-medium hover:underline"
          >
            {value.name}
          </a>
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="ml-auto text-xs text-ink-soft hover:underline"
          >
            Cambiar
          </button>
        </div>
      ) : (
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-line px-3 py-2.5 text-sm hover:bg-paper focus-within:ring-2 focus-within:ring-brand">
          <span className="shrink-0 rounded-lg bg-ink px-3 py-1.5 font-medium text-white">
            {busy ? "Subiendo…" : "Subir archivo"}
          </span>
          <span className="text-ink-soft">PDF, JPG o PNG · máx. 10 MB</span>
          <input
            id={id}
            type="file"
            className="sr-only"
            disabled={busy}
            accept=".pdf,.docx,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
            onChange={(e) => upload(e.target.files?.[0])}
          />
        </label>
      )}
      {error && (
        <p role="alert" className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
