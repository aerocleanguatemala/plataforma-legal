/**
 * Motor de plantillas de documentos. Función pura (se usa en el navegador para la vista previa
 * y en el servidor para generar el archivo).
 *
 * Sintaxis:
 *   {{clave}}                       dato a reemplazar
 *   {{#si clave}} ... {{/si}}       bloque que aparece solo si el dato tiene valor (y no es "no")
 *   # Título / ## Subtítulo         al inicio de un párrafo
 *   **negrita**                     dentro del texto
 * Los párrafos se separan con una línea en blanco.
 */

/**
 * Un párrafo del documento. Si el párrafo de la plantilla tenía saltos de línea simples
 * (por ejemplo, el destinatario de una carta), cada línea es un bloque con `lines`:
 * "line" = sin espacio después, "last" = última línea del grupo. Esas líneas no se justifican.
 */
export type Block = { kind: "h1" | "h2" | "p"; runs: { text: string; bold: boolean }[]; lines?: "line" | "last" };

const VAR = /\{\{\s*([a-z0-9_]+)\s*\}\}/g;
const IF = /\{\{#si\s+([a-z0-9_]+)\s*\}\}([\s\S]*?)\{\{\/si\}\}/g;

/** Claves que usa la plantilla, en orden de aparición. */
export function templateKeys(body: string): string[] {
  const keys: string[] = [];
  const add = (k: string) => !keys.includes(k) && keys.push(k);
  for (const m of body.matchAll(/\{\{(?:#si\s+)?\s*([a-z0-9_]+)\s*\}\}/g)) add(m[1]);
  return keys;
}

/** Errores de sintaxis comunes, para mostrarlos al editar. */
export function validateTemplate(body: string): string[] {
  const errors: string[] = [];
  const opens = (body.match(/\{\{#si\s/g) ?? []).length;
  const closes = (body.match(/\{\{\/si\}\}/g) ?? []).length;
  if (opens !== closes) errors.push(`Hay ${opens} bloques {{#si …}} y ${closes} cierres {{/si}}.`);
  const stray = body
    .replace(/\{\{#si\s+[a-z0-9_]+\s*\}\}|\{\{\/si\}\}/g, "")
    .replace(VAR, "")
    .match(/\{\{[^}]*\}\}/g);
  if (stray) errors.push(`No se reconoce: ${[...new Set(stray)].slice(0, 3).join(", ")}. Usa minúsculas, números y guion bajo.`);
  return errors;
}

const truthy = (v: string | undefined) => !!v && v.trim() !== "" && v.trim().toLowerCase() !== "no";

export function renderText(body: string, values: Record<string, string>): { text: string; missing: string[] } {
  const missing: string[] = [];
  let text = body;
  // Bloques condicionales (sin anidar), repetido por si hay varios.
  text = text.replace(IF, (_, key: string, inner: string) => (truthy(values[key]) ? inner : ""));
  text = text.replace(VAR, (_, key: string) => {
    const v = values[key]?.trim();
    if (!v) {
      if (!missing.includes(key)) missing.push(key);
      return `[FALTA: ${key}]`;
    }
    return v;
  });
  return { text: text.replace(/\n{3,}/g, "\n\n").trim(), missing };
}

function runs(line: string): Block["runs"] {
  return line
    .split(/(\*\*[^*]+\*\*)/g)
    .filter(Boolean)
    .map((part) => (part.startsWith("**") && part.endsWith("**") ? { text: part.slice(2, -2), bold: true } : { text: part, bold: false }));
}

export function toBlocks(text: string): Block[] {
  const out: Block[] = [];
  for (const para of text.split(/\n\s*\n/)) {
    const lines = para.split("\n").map((l) => l.replace(/[ \t]+/g, " ").trim()).filter(Boolean);
    if (lines.length === 0) continue;
    const first = lines[0];
    if (first.startsWith("## ")) out.push({ kind: "h2", runs: runs(lines.join(" ").slice(3)) });
    else if (first.startsWith("# ")) out.push({ kind: "h1", runs: runs(lines.join(" ").slice(2)) });
    else if (lines.length === 1) out.push({ kind: "p", runs: runs(first) });
    else lines.forEach((l, i) => out.push({ kind: "p", runs: runs(l), lines: i === lines.length - 1 ? "last" : "line" }));
  }
  return out;
}

export function renderTemplate(body: string, values: Record<string, string>) {
  const { text, missing } = renderText(body, values);
  return { blocks: toBlocks(text), missing };
}

/** Etiqueta legible para una clave: "cliente_nombre" → "Cliente nombre". */
export const keyLabel = (k: string) => (k.charAt(0).toUpperCase() + k.slice(1)).replace(/_/g, " ");
