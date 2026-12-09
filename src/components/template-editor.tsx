"use client";

import { startTransition, useActionState, useMemo, useState } from "react";
import { saveTemplate, type TemplateState } from "@/app/admin/plantillas/actions";
import { DocPreview } from "@/components/doc-preview";
import { renderTemplate, templateKeys, validateTemplate } from "@/lib/templates/engine";

const field = "mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-brand";

export function TemplateEditor(props: {
  id: string;
  name: string;
  description: string;
  body: string;
  status: "borrador" | "validada";
  autoKeys: Record<string, string>;
  sample: Record<string, string>;
}) {
  const [state, action, pending] = useActionState<TemplateState, FormData>(saveTemplate, {});
  const [body, setBody] = useState(props.body);
  const preview = useMemo(() => renderTemplate(body, props.sample), [body, props.sample]);
  const errors = useMemo(() => validateTemplate(body), [body]);
  const keys = useMemo(() => templateKeys(body), [body]);
  const manual = keys.filter((k) => !(k in props.autoKeys));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
      className="mt-6 grid gap-6 lg:grid-cols-2"
    >
      <input type="hidden" name="id" value={props.id} />
      <div className="space-y-3 text-sm">
        <label className="block">Nombre<input name="name" defaultValue={props.name} required className={field} /></label>
        <label className="block">Para qué sirve<input name="description" defaultValue={props.description} className={field} /></label>
        <label className="block">
          Texto de la plantilla
          <textarea
            name="body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={22}
            spellCheck
            className={`${field} font-mono text-[13px] leading-relaxed`}
          />
        </label>
        {errors.map((e) => <p key={e} className="rounded-lg bg-red-50 p-2.5 text-red-700">{e}</p>)}
        <label className="block">
          Estado
          <select name="status" defaultValue={props.status} className={field}>
            <option value="borrador">Borrador: lo generado lleva marca de borrador</option>
            <option value="validada">Validada por la firma: lista para clientes</option>
          </select>
        </label>
        {state.error && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-red-700">{state.error}</p>}
        {state.ok && <p role="status" className="text-emerald-700">{state.ok}</p>}
        <button disabled={pending || errors.length > 0} className="rounded-lg bg-ink px-4 py-2 font-medium text-white hover:bg-black disabled:opacity-50">
          {pending ? "Guardando…" : "Guardar plantilla"}
        </button>
        <details className="rounded-xl bg-paper p-4">
          <summary className="cursor-pointer font-medium">Cómo escribir la plantilla</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-soft">
            <li><code>{"{{clave}}"}</code> se reemplaza por el dato. Usa minúsculas y guion bajo.</li>
            <li><code>{"{{#si clave}} … {{/si}}"}</code> muestra el texto solo si ese dato tiene valor.</li>
            <li>Un párrafo que empieza con <code># </code> es título; con <code>## </code>, subtítulo. <code>**texto**</code> va en negrita.</li>
            <li>Deja una línea en blanco entre párrafos.</li>
          </ul>
          <p className="mt-3 font-medium">Datos que se llenan solos</p>
          <ul className="mt-1 grid gap-x-4 sm:grid-cols-2">
            {Object.entries(props.autoKeys).map(([k, v]) => (
              <li key={k} className="text-ink-soft"><code className="text-ink">{k}</code>: {v}</li>
            ))}
          </ul>
        </details>
      </div>

      <div>
        <p className="text-sm font-medium">Vista previa con datos de ejemplo</p>
        {manual.length > 0 && (
          <p className="mt-1 text-xs text-ink-soft">El abogado escribirá al generar: {manual.join(", ")}.</p>
        )}
        <DocPreview blocks={preview.blocks} draft={props.status === "borrador"} />
      </div>
    </form>
  );
}
