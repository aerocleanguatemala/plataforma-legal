import { UNSURE, type Field, type FileRef, type IntakeAnswers, type IntakeForm, type IntakeValue, type Step } from "./types";

type Scope = IntakeAnswers;

const isFileRef = (v: unknown): v is FileRef =>
  !!v && typeof v === "object" && !Array.isArray(v) && typeof (v as FileRef).id === "string" && typeof (v as FileRef).name === "string";

/**
 * ¿Se muestra el campo? La condición se busca en el mismo nivel y, si no está, en el nivel de arriba.
 * Una clave "paso.campo" apunta a otro paso del formulario (necesita `root`).
 */
export function isVisible(field: Field, scope: Scope, parent?: Scope, root?: IntakeAnswers) {
  if (!field.showIf) return true;
  const { key, equals } = field.showIf;
  let v: IntakeValue | undefined;
  if (key.includes(".")) {
    const [stepKey, k] = key.split(".", 2);
    v = (root?.[stepKey] as Scope | undefined)?.[k];
  } else v = key in scope ? scope[key] : parent?.[key];
  const want = Array.isArray(equals) ? equals : [equals];
  if (Array.isArray(v)) return v.some((x) => typeof x === "string" && want.includes(x));
  return typeof v === "string" && want.includes(v);
}

const isEmpty = (v: IntakeValue | undefined) =>
  v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Errores de un paso: ruta del campo → mensaje. */
export function validateStep(step: Step, stepAnswers: Scope = {}, root?: IntakeAnswers): Record<string, string> {
  const errors: Record<string, string> = {};
  const check = (fields: Field[], scope: Scope, path: string, parent?: Scope) => {
    for (const f of fields) {
      if (f.kind === "info" || !isVisible(f, scope, parent, root)) continue;
      const p = path ? `${path}.${f.key}` : f.key;
      const v = scope[f.key];
      if (f.kind === "group") {
        const items = Array.isArray(v) ? (v as IntakeAnswers[]) : [];
        if (items.length < (f.min ?? 0)) errors[p] = `Agrega al menos ${f.min === 1 ? "uno" : f.min}.`;
        items.forEach((item, i) => check(f.fields, item ?? {}, `${p}.${i}`, scope));
        continue;
      }
      if (f.unsure && scope[f.key + UNSURE] === true) continue;
      if (isEmpty(v)) {
        if (f.required) errors[p] = f.kind === "file" ? "Sube el archivo." : f.kind === "choice" ? "Elige una opción." : "Este dato es obligatorio.";
        continue;
      }
      if (f.kind === "email" && !EMAIL.test(String(v))) errors[p] = "Correo inválido.";
      if ((f.kind === "number" || f.kind === "money") && (typeof v !== "number" || !Number.isFinite(v) || v < 0)) errors[p] = "Escribe un número válido.";
      if (f.kind === "number" && typeof v === "number") {
        if (f.min !== undefined && v < f.min) errors[p] = `Mínimo ${f.min}.`;
        if (f.max !== undefined && v > f.max) errors[p] = `Máximo ${f.max}.`;
      }
    }
  };
  check(step.fields, stepAnswers, "");
  return errors;
}

export function validateForm(form: IntakeForm, answers: IntakeAnswers) {
  const out: Record<string, Record<string, string>> = {};
  for (const s of form.steps) {
    const e = validateStep(s, (answers[s.key] as IntakeAnswers) ?? {}, answers);
    if (Object.keys(e).length) out[s.key] = e;
  }
  return out;
}

const MAX_TEXT = 4000;

/**
 * Limpia lo que manda el navegador: solo claves conocidas, tipos correctos y textos acotados.
 * Los campos ocultos por una condición se descartan.
 */
export function sanitize(form: IntakeForm, raw: unknown): IntakeAnswers {
  const src = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const answers: IntakeAnswers = {};
  const clean = (fields: Field[], input: Record<string, unknown>, parent?: Scope): Scope => {
    const out: Scope = {};
    // Primero los campos de elección: otros campos dependen de ellos.
    const ordered = [...fields].sort((a, b) => Number(b.kind === "choice") - Number(a.kind === "choice"));
    for (const f of ordered) {
      if (f.kind === "info") continue;
      const v = input[f.key];
      if (f.unsure && input[f.key + UNSURE] === true) out[f.key + UNSURE] = true;
      switch (f.kind) {
        case "group": {
          if (!Array.isArray(v)) break;
          out[f.key] = v
            .slice(0, f.max ?? 20)
            .map((item) => clean(f.fields, item && typeof item === "object" ? (item as Record<string, unknown>) : {}, { ...(parent ?? {}), ...out }));
          break;
        }
        case "choice": {
          const allowed = new Set(f.options.map((o) => o.value));
          if (f.multiple) {
            if (Array.isArray(v)) out[f.key] = v.filter((x): x is string => typeof x === "string" && allowed.has(x));
          } else if (typeof v === "string" && allowed.has(v)) out[f.key] = v;
          break;
        }
        case "money":
        case "number": {
          const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v.replace(/,/g, "")) : NaN;
          if (Number.isFinite(n)) out[f.key] = f.kind === "money" ? Math.round(n * 100) / 100 : n;
          break;
        }
        case "file":
          if (isFileRef(v)) out[f.key] = { id: v.id, name: String(v.name).slice(0, 200) };
          break;
        default:
          if (typeof v === "string") out[f.key] = v.slice(0, MAX_TEXT);
      }
    }
    // Descartar lo que quedó oculto.
    for (const f of fields) if (f.kind !== "info" && !isVisible(f, out, parent, answers)) {
      delete out[f.key];
      delete out[f.key + UNSURE];
    }
    return out;
  };
  for (const s of form.steps) {
    const input = src[s.key];
    answers[s.key] = clean(s.fields, input && typeof input === "object" ? (input as Record<string, unknown>) : {});
  }
  return answers;
}

/** Todos los archivos citados en las respuestas (para verificar que pertenecen a la solicitud). */
export function fileIds(answers: IntakeAnswers): string[] {
  const ids: string[] = [];
  const walk = (v: unknown) => {
    if (isFileRef(v)) ids.push(v.id);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk(answers);
  return ids;
}

/** Quita los archivos que no están en `keep` (p. ej., de otra solicitud). */
export function dropFiles(answers: IntakeAnswers, keep: Set<string>): IntakeAnswers {
  const walk = (x: unknown): unknown => {
    if (isFileRef(x)) return keep.has(x.id) ? x : undefined;
    if (Array.isArray(x)) return x.map(walk);
    if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, walk(v)]).filter(([, v]) => v !== undefined));
    return x;
  };
  return walk(answers) as IntakeAnswers;
}

/** Cuántos pasos están completos. */
export function progress(form: IntakeForm, answers: IntakeAnswers) {
  const done = form.steps.filter((s) => Object.keys(validateStep(s, (answers[s.key] as IntakeAnswers) ?? {}, answers)).length === 0).length;
  return { done, total: form.steps.length };
}

/** Campos en los que el cliente marcó "No sé" (para que el abogado lo llame). */
export function unsureLabels(form: IntakeForm, answers: IntakeAnswers): string[] {
  const out: string[] = [];
  const walk = (fields: Field[], scope: Scope, prefix: string) => {
    for (const f of fields) {
      if (f.kind === "info") continue;
      if (f.kind === "group") {
        const items = Array.isArray(scope[f.key]) ? (scope[f.key] as IntakeAnswers[]) : [];
        items.forEach((it, i) => walk(f.fields, it, `${prefix}${f.itemLabel} ${i + 1} · `));
      } else if (scope[f.key + UNSURE] === true) out.push(prefix + f.label);
    }
  };
  for (const s of form.steps) walk(s.fields, (answers[s.key] as IntakeAnswers) ?? {}, "");
  return out;
}

export type SummaryItem = { label: string; value?: string; file?: FileRef; unsure?: boolean; group?: { title: string; items: SummaryItem[] }[] };

const money = (n: number) => `Q ${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** Respuestas en forma legible, para la ficha del abogado. */
export function summarize(form: IntakeForm, answers: IntakeAnswers) {
  const items = (fields: Field[], scope: Scope, parent?: Scope): SummaryItem[] =>
    fields.flatMap((f): SummaryItem[] => {
      if (f.kind === "info" || !isVisible(f, scope, parent, answers)) return [];
      const v = scope[f.key];
      if (f.kind === "group") {
        const list = Array.isArray(v) ? (v as IntakeAnswers[]) : [];
        return [{ label: f.label, group: list.map((it, i) => ({ title: `${f.itemLabel} ${i + 1}`, items: items(f.fields, it, scope) })) }];
      }
      const unsure = scope[f.key + UNSURE] === true;
      if (isFileRef(v)) return [{ label: f.label, file: v, unsure }];
      let value: string | undefined;
      if (f.kind === "choice") {
        const labelOf = (x: string) => f.options.find((o) => o.value === x)?.label ?? x;
        value = Array.isArray(v) ? (v as string[]).map(labelOf).join(", ") : typeof v === "string" ? labelOf(v) : undefined;
      } else if (f.kind === "money" && typeof v === "number") value = money(v);
      else if (f.kind === "number" && typeof v === "number") value = `${v}${f.suffix ? ` ${f.suffix}` : ""}`;
      else if (typeof v === "string" && v) value = v;
      return [{ label: f.label, value, unsure }];
    });
  return form.steps.map((s) => ({ key: s.key, title: s.title, items: items(s.fields, (answers[s.key] as IntakeAnswers) ?? {}) }));
}

export type ChecklistItem = { label: string; file: boolean; required: boolean; conditional: boolean };

/**
 * Todo lo que el formulario va a pedir para un servicio, antes de que el cliente pague (ficha pública).
 * Los campos que dependen de un valor que ya viene lleno para el servicio (prefill) se resuelven;
 * los que dependen de lo que el cliente conteste se marcan como "si aplica".
 */
export function checklist(form: IntakeForm, prefill: IntakeAnswers = {}) {
  const items = (fields: Field[], stepKey: string, inGroup = ""): ChecklistItem[] =>
    fields.flatMap((f): ChecklistItem[] => {
      if (f.kind === "info") return [];
      let conditional = false;
      if (f.showIf) {
        const [sk, k] = f.showIf.key.includes(".") ? f.showIf.key.split(".", 2) : [stepKey, f.showIf.key];
        const known = inGroup ? undefined : (prefill[sk] as IntakeAnswers | undefined)?.[k];
        if (known !== undefined) {
          if (!isVisible({ ...f, showIf: { key: `${sk}.${k}`, equals: f.showIf.equals } } as Field, {}, undefined, prefill)) return [];
        } else conditional = true;
      }
      if ((prefill[stepKey] as IntakeAnswers | undefined)?.[f.key] !== undefined && !inGroup) return [];
      if (f.kind === "group") {
        const inner = items(f.fields, stepKey, `${f.itemLabel}: `).filter((i) => i.file);
        const head = { label: f.label, file: false, required: (f.min ?? 0) > 0, conditional };
        return [head, ...inner.map((i) => ({ ...i, conditional: i.conditional || conditional || (f.min ?? 0) === 0 }))];
      }
      return [{ label: inGroup + f.label, file: f.kind === "file", required: !!f.required && !f.unsure, conditional }];
    });
  return form.steps.map((s) => ({ key: s.key, title: s.title, items: items(s.fields, s.key) })).filter((s) => s.items.length > 0);
}
