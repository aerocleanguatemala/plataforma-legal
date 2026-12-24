import { costsFor } from "@/db/data/costos-oficiales";
import { OfficialCosts } from "@/components/official-costs";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getActiveSlugs, getService } from "@/lib/catalog";
import { QuoteForm } from "@/components/quote-form";
import { TrustNote } from "@/components/trust-note";
import { formForService, prefillFor } from "@/lib/intake/forms";
import { checklist } from "@/lib/intake/logic";
import { EXPLICACIONES } from "@/db/data/explicaciones";
import { deliverablesFor } from "@/lib/intake/entregables";
import { isNotarialService } from "@/lib/phases/templates";
import { seCotiza } from "@/db/data/servicios-cotizar";

export async function generateStaticParams() {
  const slugs = await getActiveSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/servicios/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = await getService(slug);
  return s ? { title: s.name, description: s.summary } : {};
}

export default function ServicePage({ params }: PageProps<"/servicios/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-5 py-12 text-ink-soft">Cargando…</div>}>
      <ServiceDetail params={params} />
    </Suspense>
  );
}

async function ServiceDetail({ params }: { params: PageProps<"/servicios/[slug]">["params"] }) {
  const { slug } = await params;
  const s = await getService(slug);
  if (!s) notFound();
  const intakeForm = formForService(s.slug);
  const costs = costsFor(s.slug);
  const cotizar = seCotiza(s.slug);

  const flags = [
    s.requiresLawyerReview && "Revisión de abogado incluida",
    !cotizar && s.requiresNotary && "Requiere intervención notarial",
    !cotizar && s.requiresRegistry && "Requiere inscripción registral",
  ].filter(Boolean) as string[];

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <nav className="text-sm text-ink-soft">
        <Link href="/servicios" className="hover:text-ink">Servicios</Link>
        <span className="mx-2">/</span>
        <Link href={`/areas/${s.category.slug}`} className="hover:text-ink">{s.category.name}</Link>
        {s.area && (
          <>
            <span className="mx-2">/</span>
            <Link href={`/areas/${s.category.slug}#${s.area.slug}`} className="hover:text-ink">{s.area.name}</Link>
          </>
        )}
      </nav>

      <header className="mt-4 max-w-3xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{s.name}</h1>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">{s.description}</p>
        <TrustNote className="mt-3" />
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-paper px-3 py-1 text-xs font-medium ring-1 ring-line">⏱ {s.estimatedTime}</span>
          {isNotarialService(s.slug) && (
            <span
              className="rounded-full bg-paper px-3 py-1 text-xs font-medium ring-1 ring-line"
              title="Cuando el documento esté listo te avisamos y eliges cuándo y dónde firmar."
            >
              ✍️ Se firma en persona ante notario
            </span>
          )}
          {flags.map((f) => (
            <span key={f} className="rounded-full bg-paper px-3 py-1 text-xs font-medium ring-1 ring-line">{f}</span>
          ))}
        </div>
        {s.isDraft && (
          <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">
            Ficha en borrador: contenido y precios pendientes de validación. No representa una oferta.
          </p>
        )}
        {cotizar && !s.isDraft && (
          <p className="mt-4 rounded-xl border border-line bg-paper p-3 text-sm">
            <strong className="font-medium">Este servicio se cotiza según tu caso.</strong> Un abogado te contacta y te confirma el
            precio, el plazo, los requisitos y los costos oficiales antes de que pagues.
          </p>
        )}
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <InfoList title="Qué incluye" items={s.scope} />
        <InfoList title={cotizar ? "Qué recibes (por confirmar)" : "Qué recibes"} items={deliverablesFor(s.slug, s.deliverables)} />
        <InfoList title="Qué necesitas" items={s.requirements} />
        <InfoList title="No incluye" items={s.excluded} muted />
      </div>

      {EXPLICACIONES[s.slug] && (
        <section className="mt-6 rounded-2xl border border-line bg-white p-5 text-sm">
          <h2 className="font-semibold">¿De qué se trata?</h2>
          <p className="mt-1 leading-relaxed text-ink-soft">{EXPLICACIONES[s.slug].que}</p>
          <h3 className="mt-3 font-medium">Lo esencial del contrato</h3>
          <ul className="mt-1 grid gap-x-6 gap-y-1 sm:grid-cols-2">
            {EXPLICACIONES[s.slug].elementos.map((e) => (
              <li key={e} className="flex gap-2">
                <span aria-hidden className="text-brand">•</span>
                {e}
              </li>
            ))}
          </ul>
        </section>
      )}
      {intakeForm && <IntakePreview form={intakeForm} slug={s.slug} />}

      <div className="mt-10">
        <h2 className="text-xl font-semibold tracking-tight">Lo que pagas</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Separamos nuestros <strong className="font-medium text-ink">honorarios</strong> (el trabajo del abogado) de los{" "}
          <strong className="font-medium text-ink">costos oficiales</strong> (lo que cobra el Estado o el registro).
        </p>
      </div>
      {costs && (
        <div className="mt-5">
          <OfficialCosts costs={costs} />
        </div>
      )}

      <div className="mt-6">
        <QuoteForm slug={s.slug} pricing={s.pricing} isDraft={s.isDraft} priceConfirmed={s.priceConfirmed} />
      </div>

      {s.terms && <p className="mt-8 max-w-3xl text-xs leading-relaxed text-ink-soft">{s.terms}</p>}
    </div>
  );
}

function InfoList({ title, items, muted }: { title: string; items: string[]; muted?: boolean }) {
  if (items.length === 0) return null;
  return (
    <div className="rounded-2xl border border-line p-5">
      <h2 className="text-sm font-semibold">{title}</h2>
      <ul className={`mt-3 space-y-2 text-sm ${muted ? "text-ink-soft" : ""}`}>
        {items.map((i) => (
          <li key={i} className="flex gap-2">
            <span aria-hidden className={muted ? "text-ink-soft" : "text-brand"}>{muted ? "–" : "✓"}</span>
            {i}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Todo lo que se pedirá en el formulario, para que el cliente lo vea antes de pagar. */
function IntakePreview({ form, slug }: { form: NonNullable<ReturnType<typeof formForService>>; slug: string }) {
  const steps = checklist(form, prefillFor(form, slug));
  const docs = [...new Map(steps.flatMap((st) => st.items.filter((i) => i.file && !i.label.endsWith(": Archivo"))).map((i) => [i.label, i])).values()];
  return (
    <section className="mt-6 rounded-2xl border border-brand/30 bg-brand-soft/40 p-5 text-sm">
      <h2 className="font-semibold">Lo que te vamos a pedir</h2>
      <p className="mt-1 text-ink-soft">
        Después de crear tu cuenta llenas un formulario corto por pasos. Un abogado revisa tus datos, te contacta para confirmar tu caso y solo entonces pagas. Si algo no lo sabes, lo marcas y el abogado te ayuda.
      </p>
      <ul className="mt-3 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
        {form.summary.map((i) => (
          <li key={i} className="flex gap-2">
            <span aria-hidden className="text-brand">✓</span>
            {i}
          </li>
        ))}
      </ul>
      {docs.length > 0 && (
        <div className="mt-4 rounded-xl border border-line bg-white/70 p-4">
          <h3 className="font-semibold">Documentos para tener a mano</h3>
          <ul className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
            {docs.map((d) => (
              <li key={d.label} className="flex gap-2">
                <span aria-hidden>📎</span>
                <span>
                  {d.label}
                  {d.conditional ? <span className="text-ink-soft"> (si aplica)</span> : !d.required ? <span className="text-ink-soft"> (si lo tienes)</span> : null}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <details className="mt-4">
        <summary className="cursor-pointer font-medium text-brand">Ver todas las preguntas, paso por paso</summary>
        <ol className="mt-3 grid gap-4 sm:grid-cols-2">
          {steps.map((st, n) => (
            <li key={st.key}>
              <p className="font-semibold">
                {n + 1}. {st.title}
              </p>
              <ul className="mt-1 space-y-0.5 text-ink-soft">
                {st.items.map((i, k) => (
                  <li key={k}>
                    {i.file ? "📎 " : "· "}
                    {i.label}
                    {i.conditional && <span className="text-xs"> (si aplica)</span>}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </details>
    </section>
  );
}
