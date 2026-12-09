import type { Block } from "@/lib/templates/engine";

/** Vista previa del documento, con los datos faltantes resaltados. */
export function DocPreview({ blocks, draft }: { blocks: Block[]; draft: boolean }) {
  return (
    <article className="mt-2 rounded-2xl border border-line bg-white p-8 font-serif text-[15px] leading-relaxed shadow-sm">
      {draft && <p className="mb-4 text-center text-xs font-bold text-red-700">BORRADOR – plantilla no validada</p>}
      {blocks.map((b, i) => {
        const content = b.runs.map((r, j) => (
          <span key={j} className={r.bold ? "font-bold" : undefined}>
            {r.text.split(/(\[FALTA: [a-z0-9_]+\])/).map((t, k) => (t.startsWith("[FALTA") ? <mark key={k} className="rounded bg-amber-100 px-1 font-sans text-xs">{t}</mark> : t))}
          </span>
        ));
        if (b.kind === "h1") return <h2 key={i} className="mb-4 text-center text-lg font-bold">{content}</h2>;
        if (b.kind === "h2") return <h3 key={i} className="mb-3 font-bold">{content}</h3>;
        if (b.lines) return <p key={i} className={b.lines === "line" ? "" : "mb-3"}>{content}</p>;
        return <p key={i} className="mb-3 text-justify">{content}</p>;
      })}
    </article>
  );
}
