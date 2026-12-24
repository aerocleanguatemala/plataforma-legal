"use client";

import { startTransition, useActionState, useMemo, useState } from "react";
import { generateDocument, type GenerateState } from "@/app/admin/solicitudes/[reference]/generar/actions";
import { DocPreview } from "@/components/doc-preview";
import { renderTemplate } from "@/lib/templates/engine";

const field = "mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-brand";

type Field = { key: string; label: string; value: string; auto: boolean; long: boolean };

export function GenerateForm(props: { requestId: string; templateId: string; body: string; draft: boolean; fields: Field[] }) {
  const [state, action, pending] = useActionState<GenerateState, FormData>(generateDocument, {});
  const [values, setValues] = useState(() => Object.fromEntries(props.fields.map((f) => [f.key, f.value])));
  const preview = useMemo(() => renderTemplate(props.body, values), [props.body, values]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
      className="mt-6 grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]"
    >
      <input type="hidden" name="requestId" value={props.requestId} />
      <input type="hidden" name="templateId" value={props.templateId} />
      <div className="space-y-3 text-sm">
        <p className="text-ink-soft">Revisa y corrige los datos. Los marcados “de la solicitud” se llenaron solos.</p>
        {props.fields.map((f) => (
          <label key={f.key} className="block">
            {f.label}
            {f.auto && <span className="ml-1 text-xs text-ink-soft">· de la solicitud</span>}
            {f.long ? (
              <textarea name={`v_${f.key}`} rows={4} value={values[f.key]} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} className={field} />
            ) : (
              <input name={`v_${f.key}`} value={values[f.key]} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} className={field} />
            )}
          </label>
        ))}
        {preview.missing.length > 0 && (
          <label className="flex items-start gap-2 rounded-lg bg-amber-50 p-2.5 text-amber-900">
            <input type="checkbox" name="allowMissing" value="1" className="mt-0.5" />
            Generar con espacios en blanco ({preview.missing.length} dato{preview.missing.length === 1 ? "" : "s"} sin llenar)
          </label>
        )}
        {state.error && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-red-700">{state.error}</p>}
        <button disabled={pending} className="rounded-lg bg-ink px-4 py-2 font-medium text-white hover:bg-black disabled:opacity-50">
          {pending ? "Generando…" : "Generar Word"}
        </button>
        <p className="text-xs text-ink-soft">El documento queda guardado en la solicitud, oculto para el cliente hasta que decidas compartirlo.</p>
      </div>
      <div>
        <p className="text-sm font-medium">Vista previa</p>
        <DocPreview blocks={preview.blocks} draft={props.draft} />
      </div>
    </form>
  );
}
