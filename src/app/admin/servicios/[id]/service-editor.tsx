"use client";

import { startTransition, useActionState, useMemo, useState } from "react";
import { saveService, type SaveState } from "../actions";
import { computeQuote, formatMoney, startingPrice } from "@/lib/quote/engine";
import {
  COMPONENT_KINDS,
  COMPONENT_KIND_LABELS,
  pricingConfigSchema,
  type PriceLine,
  type PricingConfig,
} from "@/lib/quote/types";
import type { Service } from "@/db/schema";

type Props = {
  service: Omit<Service, "pricing"> & { pricing: PricingConfig };
  areas: { id: string; name: string; rubro: string }[];
};

type EditableLine = { key: string; kind: PriceLine["kind"]; label: string; quetzales: string; taxable: boolean };

const DEFAULT_TAXABLE: Record<PriceLine["kind"], boolean> = {
  honorarios: true,
  tasa_gubernamental: false,
  gasto_notarial: false,
  impuesto_documento: false,
  terceros: false,
};

export function ServiceEditor({ service, areas }: Props) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveService, {});
  const [pricingType, setPricingType] = useState(service.pricing.type);
  const [lines, setLines] = useState<EditableLine[]>(
    service.pricing.base.map((l) => ({ ...l, quetzales: String(l.amount / 100) })),
  );
  const [questions, setQuestions] = useState(
    service.pricing.questions.length ? JSON.stringify(service.pricing.questions, null, 2) : "",
  );

  // Vista previa: precio "desde" con lo que está en pantalla.
  const preview = useMemo(() => {
    try {
      const cfg = pricingConfigSchema.parse({
        ...service.pricing,
        type: pricingType,
        base: toLines(lines),
        questions: questions.trim() ? JSON.parse(questions) : [],
      });
      computeQuote(cfg, {});
      const from = startingPrice(cfg);
      return { ok: true as const, text: from === null ? "A la medida" : formatMoney(from, cfg.currency) };
    } catch {
      return { ok: false as const, text: "Revisa los datos de precio" };
    }
  }, [service.pricing, pricingType, lines, questions]);

  const update = (i: number, patch: Partial<EditableLine>) =>
    setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  return (
    <form
      // onSubmit en vez de action={...}: así un error de validación no borra lo que se escribió.
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
      className="mt-6 space-y-6"
    >
      <input type="hidden" name="id" value={service.id} />
      <input type="hidden" name="baseLines" value={JSON.stringify(toLines(lines))} />

      <Card title="Publicación">
        <div className="grid gap-2 sm:grid-cols-3">
          <Toggle name="active" label="Visible al público" defaultChecked={service.active} />
          <Toggle name="priceConfirmed" label="Precio confirmado (mostrar montos)" defaultChecked={service.priceConfirmed} />
          <Toggle name="isDraft" label="Ficha en borrador" defaultChecked={service.isDraft} />
        </div>
      </Card>

      <Card title="Contenido">
        <div className="grid gap-4 sm:grid-cols-2">
          <Text label="Nombre" name="name" defaultValue={service.name} />
          <label className="block">
            <span className="text-sm font-medium">Rubro y área</span>
            <select name="areaId" defaultValue={service.areaId ?? ""} className={input}>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>{a.rubro} › {a.name}</option>
              ))}
            </select>
          </label>
          <Text label="Resumen (tarjeta del catálogo)" name="summary" defaultValue={service.summary} className="sm:col-span-2" />
          <Area label="Descripción" name="description" defaultValue={service.description} rows={3} className="sm:col-span-2" />
          <Text label="Plazo estimado" name="estimatedTime" defaultValue={service.estimatedTime} />
          <Text label="Recomendación interna (MVP, Fase 2, Evaluar)" name="recommendation" defaultValue={service.recommendation ?? ""} required={false} />
          <Area label="Qué incluye (uno por línea)" name="scope" defaultValue={service.scope.join("\n")} />
          <Area label="Qué recibe el cliente (uno por línea)" name="deliverables" defaultValue={service.deliverables.join("\n")} />
          <Area label="Qué necesita el cliente (uno por línea)" name="requirements" defaultValue={service.requirements.join("\n")} />
          <Area label="No incluye (uno por línea)" name="excluded" defaultValue={service.excluded.join("\n")} />
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <Toggle name="requiresNotary" label="Requiere notario" defaultChecked={service.requiresNotary} />
          <Toggle name="requiresRegistry" label="Requiere registro" defaultChecked={service.requiresRegistry} />
          <Toggle name="requiresLawyerReview" label="Revisión de abogado" defaultChecked={service.requiresLawyerReview} />
        </div>
      </Card>

      <Card title="Precio">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <label className="block">
            <span className="text-sm font-medium">Tipo de precio</span>
            <select
              name="pricingType"
              value={pricingType}
              onChange={(e) => setPricingType(e.target.value as PricingConfig["type"])}
              className={input}
            >
              <option value="fixed">Fijo</option>
              <option value="variable">Variable (según respuestas)</option>
              <option value="custom">Personalizado (lo cotiza un abogado)</option>
            </select>
          </label>
          <div className={`rounded-xl px-4 py-2.5 text-sm ${preview.ok ? "bg-paper" : "bg-red-50 text-red-700"}`}>
            Precio que verá el cliente: <b className="tabular-nums">{preview.text}</b>
            {preview.ok && pricingType !== "custom" && <span className="text-ink-soft"> (IVA incl.)</span>}
          </div>
        </div>

        <p className="mt-5 text-sm font-medium">Líneas de precio base (sin IVA)</p>
        <p className="text-xs text-ink-soft">El IVA se calcula solo sobre las líneas marcadas como gravadas.</p>
        <div className="mt-3 space-y-2">
          {lines.map((l, i) => (
            <div key={i} className="grid grid-cols-12 items-center gap-2">
              <select
                aria-label="Tipo de costo"
                value={l.kind}
                onChange={(e) => {
                  const kind = e.target.value as PriceLine["kind"];
                  update(i, { kind, taxable: DEFAULT_TAXABLE[kind] });
                }}
                className={`${input} col-span-12 mt-0 min-w-0 sm:col-span-3`}
              >
                {COMPONENT_KINDS.map((k) => (
                  <option key={k} value={k}>{COMPONENT_KIND_LABELS[k]}</option>
                ))}
              </select>
              <input
                aria-label="Concepto"
                value={l.label}
                onChange={(e) => update(i, { label: e.target.value })}
                placeholder="Concepto"
                className={`${input} col-span-7 mt-0 min-w-0 sm:col-span-4`}
              />
              <input
                aria-label="Monto en quetzales"
                value={l.quetzales}
                onChange={(e) => update(i, { quetzales: e.target.value })}
                inputMode="decimal"
                placeholder="Q"
                className={`${input} col-span-5 mt-0 min-w-0 tabular-nums sm:col-span-2`}
              />
              <label className="col-span-8 flex items-center gap-2 text-sm sm:col-span-2">
                <input type="checkbox" checked={l.taxable} onChange={(e) => update(i, { taxable: e.target.checked })} />
                Gravado
              </label>
              <button
                type="button"
                onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))}
                className="col-span-4 text-right text-sm text-red-600 hover:underline sm:col-span-1"
              >
                Quitar
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setLines((ls) => [
                ...ls,
                { key: ls.some((l) => l.key === "honorarios") ? `linea_${ls.length + 1}` : "honorarios", kind: "honorarios", label: "Honorarios profesionales", quetzales: "", taxable: true },
              ])
            }
            className="rounded-lg border border-line px-3 py-1.5 text-sm hover:border-ink/30"
          >
            + Agregar línea
          </button>
        </div>

        <details className="mt-6">
          <summary className="cursor-pointer text-sm font-medium">Preguntas del cotizador (avanzado)</summary>
          <p className="mt-2 text-xs text-ink-soft">
            Preguntas que el cliente responde y que pueden sumar al precio o pedir cotización personalizada. Formato JSON; un editor visual llegará después.
          </p>
          <textarea
            name="questions"
            value={questions}
            onChange={(e) => setQuestions(e.target.value)}
            rows={12}
            spellCheck={false}
            className={`${input} font-mono text-xs`}
          />
        </details>
      </Card>

      <Card title="Notas">
        <div className="grid gap-4 sm:grid-cols-2">
          <Area label="Términos visibles al cliente" name="terms" defaultValue={service.terms} required={false} />
          <Area label="Notas internas (no las ve el cliente)" name="internalNotes" defaultValue={service.internalNotes ?? ""} required={false} />
        </div>
      </Card>

      <div className="sticky bottom-0 -mx-4 flex items-center gap-4 border-t border-line bg-white/95 px-4 py-3 sm:-mx-5 sm:px-5 backdrop-blur">
        <button disabled={pending} className="rounded-full bg-ink px-5 py-2.5 font-medium text-white hover:bg-black disabled:opacity-50">
          {pending ? "Guardando…" : "Guardar cambios"}
        </button>
        {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
        {state.ok && !pending && <p className="text-sm text-emerald-700">Guardado. El catálogo ya muestra los cambios.</p>}
      </div>
    </form>
  );
}

function toLines(lines: EditableLine[]): PriceLine[] {
  return lines
    .filter((l) => l.label.trim() || l.quetzales.trim())
    .map((l) => ({
      key: l.key,
      kind: l.kind,
      label: l.label.trim(),
      amount: Math.round(Number(l.quetzales.replace(/[,\sQq]/g, "")) * 100),
      taxable: l.taxable,
    }));
}

const input = "mt-1.5 w-full rounded-xl border border-line px-3 py-2 outline-none focus:border-brand";

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line p-5">
      <h2 className="mb-4 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Text(p: { label: string; name: string; defaultValue: string; className?: string; required?: boolean }) {
  return (
    <label className={`block ${p.className ?? ""}`}>
      <span className="text-sm font-medium">{p.label}</span>
      <input name={p.name} defaultValue={p.defaultValue} required={p.required ?? true} className={input} />
    </label>
  );
}

function Area(p: { label: string; name: string; defaultValue: string; rows?: number; className?: string; required?: boolean }) {
  return (
    <label className={`block ${p.className ?? ""}`}>
      <span className="text-sm font-medium">{p.label}</span>
      <textarea name={p.name} defaultValue={p.defaultValue} rows={p.rows ?? 4} required={p.required ?? false} className={input} />
    </label>
  );
}

function Toggle({ name, label, defaultChecked }: { name: string; label: string; defaultChecked: boolean }) {
  return (
    <label className="flex items-center gap-2.5 rounded-xl border border-line px-3 py-2.5 text-sm">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="h-4 w-4 accent-[var(--color-brand)]" />
      {label}
    </label>
  );
}
