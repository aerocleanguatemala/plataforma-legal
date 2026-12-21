import Link from "next/link";
import { LEGAL_DRAFT, LEGAL_UPDATED, type LegalDoc } from "@/lib/legal/documentos";
import { planTermsHref } from "@/lib/subscriptions/terms-link";

/** Página de un documento legal (términos o privacidad) con índice y, en borrador, los puntos por decidir. */
export function LegalDocPage({ doc, other }: { doc: LegalDoc; other: { href: string; label: string; article?: "la" | "los" } }) {
  return (
    <div className="mx-auto max-w-5xl px-5 py-14">
      <h1 className="text-3xl font-semibold tracking-tight">{doc.title}</h1>
      <p className="mt-2 text-sm text-ink-soft">Última actualización: {LEGAL_UPDATED}</p>
      {LEGAL_DRAFT && (
        <p className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <span className="font-semibold">Borrador en revisión.</span> Este texto todavía lo está validando la firma. Los recuadros
          &ldquo;Por decidir&rdquo; son puntos pendientes y desaparecen en la versión final.
        </p>
      )}
      <div className="mt-10 grid gap-10 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Contenido" className="hidden lg:block">
          <ol className="sticky top-24 space-y-1.5 text-sm">
            {doc.sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-ink-soft hover:text-brand">{s.title}</a>
              </li>
            ))}
          </ol>
        </nav>
        <article className="min-w-0 space-y-9 leading-relaxed">
          <div className="space-y-3">
            {doc.intro.map((p, i) => (
              <p key={i} className="text-lg">{p}</p>
            ))}
          </div>
          {doc.sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="text-xl font-semibold tracking-tight">{s.title}</h2>
              {s.body.map((p, i) => (
                <p key={i} className="mt-3 text-ink-soft">{p}</p>
              ))}
              {s.list && (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-ink-soft">
                  {s.list.map((li, i) => (
                    <li key={i}>{li}</li>
                  ))}
                </ul>
              )}
              {LEGAL_DRAFT && s.pending && (
                <p className="mt-4 rounded-lg border border-dashed border-amber-400 bg-amber-50/70 p-3 text-sm text-amber-900">
                  <span className="font-semibold">Por decidir:</span> {s.pending}
                </p>
              )}
            </section>
          ))}
          <p className="border-t border-line pt-6 text-sm text-ink-soft">
            Lee también {other.article ?? "la"} <Link href={other.href} className="font-medium text-brand underline">{other.label}</Link>.
          </p>
        </article>
      </div>
    </div>
  );
}

/** Texto de la casilla de aceptación, con enlaces que abren en otra pestaña para no perder el formulario. */
export function AcceptLegalLabel({ prefix = "Acepto los", plan }: { prefix?: string; plan?: { slug: string; name: string } }) {
  return (
    <>
      {prefix}{" "}
      <Link href="/terminos" target="_blank" className="font-medium text-brand underline">Términos y condiciones</Link>
      {plan ? (
        <>
          , los{" "}
          <Link href={planTermsHref(plan.slug)} target="_blank" className="font-medium text-brand underline">Términos del Plan {plan.name}</Link>
        </>
      ) : null}{" "}
      y la{" "}
      <Link href="/privacidad" target="_blank" className="font-medium text-brand underline">Política de privacidad</Link>. Autorizo el uso confidencial
      de la información y los datos que comparta para los servicios que me presten, actuales o futuros.
    </>
  );
}
