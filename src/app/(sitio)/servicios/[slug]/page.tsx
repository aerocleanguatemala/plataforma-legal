import { costsFor } from "@/db/data/costos-oficiales";
import { OfficialCosts } from "@/components/official-costs";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getActiveSlugs, getService } from "@/lib/catalog";
import { QuoteForm } from "@/components/quote-form";
import { groupSlug } from "@/components/area-parts";
import { PageHero } from "@/components/page-hero";
import { TrustNote } from "@/components/trust-note";
import { fotoDe } from "@/db/data/portada";
import { formForService, prefillFor } from "@/lib/intake/forms";
import { checklist } from "@/lib/intake/logic";
import { EXPLICACIONES } from "@/db/data/explicaciones";
import { deliverablesFor } from "@/lib/intake/entregables";
import { isNotarialService } from "@/lib/phases/templates";
import { startingPrice } from "@/lib/quote/engine";
import { formatMoney } from "@/lib/quote/money";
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

  const from = s.priceConfirmed && s.pricingType !== "custom" ? startingPrice(s.pricing) : null;
  const recibes = deliverablesFor(s.slug, s.deliverables);
  const explicacion = EXPLICACIONES[s.slug];

  const flags = [
    isNotarialService(s.slug) ? "Se firma en persona ante notario" : !cotizar && s.requiresNotary && "Requiere intervención notarial",
    s.requiresLawyerReview && "Revisión de abogado incluida",
    !cotizar && s.requiresRegistry && "Requiere inscripción registral",
  ].filter(Boolean) as string[];

  return (
    <>
      <PageHero
        ficha
        foto={fotoDe(s.category.slug, s.area?.slug)}
        title={s.name}
        description={s.description}
        crumbs={[
          { href: "/servicios", label: "Servicios" },
          { href: `/areas/${s.category.slug}`, label: s.category.name },
          ...(s.area ? [{ href: `/areas/${s.category.slug}/${groupSlug(s.category.slug, s.area.slug)}`, label: s.area.name }] : []),
        ]}
      >
        <div className="mt-9 flex flex-wrap items-end gap-x-12 gap-y-6 border-t border-white/25 pt-7">
          <Dato label={from === null ? "Precio" : s.pricingType === "variable" ? "Honorarios desde" : "Honorarios"}>
            {from === null ? (cotizar || s.priceConfirmed ? "Según tu caso" : "Por confirmar") : <>{formatMoney(from, s.pricing.currency)} <span className="text-lg text-white/75">+ IVA</span></>}
          </Dato>
          <Dato label="Tiempo estimado">{s.estimatedTime}</Dato>
          <a href="#empezar" className="rounded-full bg-gold px-8 py-3.5 text-lg font-medium text-ink hover:brightness-110 lg:ml-auto">
            {from === null ? "Pedir cotización" : "Empezar"}
          </a>
        </div>
      </PageHero>

      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-5">
          {s.isDraft && (
            <p className="mb-14 max-w-3xl rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
              Ficha en borrador: contenido y precios pendientes de validación. No representa una oferta.
            </p>
          )}
          {explicacion && (
            <div className="mb-20 sm:mb-28">
              <h2 className={titulo}>¿De qué se trata?</h2>
              <p className="mt-6 max-w-3xl text-pretty text-xl leading-relaxed text-ink-soft sm:text-2xl sm:leading-relaxed">{explicacion.que}</p>
              <h3 className="mt-10 text-2xl">Lo esencial del contrato</h3>
              <Lineas items={explicacion.elementos} />
            </div>
          )}
          {recibes.length > 0 && (
            <>
              <h2 className={titulo}>{cotizar ? "Qué recibes (por confirmar)" : "Qué recibes"}</h2>
              <Lineas items={recibes} grande />
            </>
          )}
          {s.scope.length > 0 && (
            <div className="mt-14">
              <h3 className="text-2xl">Qué incluye</h3>
              <Lineas items={s.scope} />
            </div>
          )}
          {!intakeForm && s.requirements.length > 0 && (
            <div className="mt-14">
              <h3 className="text-2xl">Qué necesitas</h3>
              <Lineas items={s.requirements} />
            </div>
          )}
          {s.excluded.length > 0 && <p className="mt-10 text-lg text-ink-soft"><span className="font-medium text-ink">No incluye:</span> {s.excluded.join(" · ")}</p>}
          <ul className="mt-10 flex flex-wrap gap-2.5">
            {flags.map((f) => <li key={f} className="rounded-full bg-paper px-5 py-2.5">{f}</li>)}
          </ul>
        </div>
      </section>

      {/* El formulario ya pide todo lo de "requirements", por eso esa lista solo sale en servicios sin formulario. */}
      {intakeForm && <IntakePreview form={intakeForm} slug={s.slug} />}

      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className={titulo}>Lo que pagas</h2>
          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            <div className="flex flex-col rounded-[28px] bg-linear-to-br from-[#f3d59a] via-gold to-[#b98a3c] p-7 sm:p-10">
              <h3 className="text-xl font-medium">Nuestros honorarios</h3>
              <p className="mb-6 mt-2 text-lg leading-relaxed">El trabajo del abogado, de principio a fin.</p>
              <p className="mt-auto text-4xl font-light tabular-nums sm:text-6xl">
                {from === null ? (cotizar || s.priceConfirmed ? "Según tu caso" : "Por confirmar") : formatMoney(from, s.pricing.currency)}
              </p>
              <p className="mt-2">
                {from === null ? "Un abogado te contacta y te confirma el precio, el plazo, los requisitos y los costos oficiales antes de que pagues." : s.pricingType === "variable" ? "Precio inicial, más IVA. Depende de tu caso." : "Más IVA."}
              </p>
            </div>
            <div className="flex flex-col rounded-[28px] bg-paper p-7 sm:p-10">
              <h3 className="text-xl font-medium">Costos oficiales</h3>
              <p className="mb-6 mt-2 text-lg leading-relaxed text-ink-soft">
                Timbres, registros e impuestos. Los fija la ley, no la firma, y se pagan al Estado o a la institución que corresponde.
              </p>
              <p className="mt-auto text-4xl font-light sm:text-6xl">Aparte</p>
              <p className="mt-2 text-ink-soft">Al costo. Los ves en tu cotización antes de pagar.</p>
            </div>
          </div>
          {costs && <OfficialCosts costs={costs} />}
        </div>
      </section>

      <section id="empezar" className="scroll-mt-14 bg-paper py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className={titulo}>{from === null ? "Pide tu cotización" : "Empieza hoy"}</h2>
          <TrustNote className="mt-5 text-lg" />
          <div className="mt-10">
            <QuoteForm slug={s.slug} pricing={s.pricing} isDraft={s.isDraft} priceConfirmed={s.priceConfirmed} />
          </div>
          {s.terms && <p className="mt-8 max-w-3xl text-sm leading-relaxed text-ink-soft">{s.terms}</p>}
        </div>
      </section>
    </>
  );
}

const titulo = "font-light text-balance text-4xl leading-[1.1] sm:text-6xl";

function Dato({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-white/75">{label}</p>
      <p className="mt-1 text-2xl font-light tabular-nums sm:text-4xl">{children}</p>
    </div>
  );
}

/** Lista en dos columnas separada por líneas finas, como la de servicios de la portada. */
function Lineas({ items, grande = false, dark = false }: { items: string[]; grande?: boolean; dark?: boolean }) {
  return (
    <ul className={`grid gap-x-12 sm:grid-cols-2 ${grande ? "mt-9 text-xl sm:text-2xl" : "mt-4 text-lg"}`}>
      {items.map((i) => (
        <li key={i} className={`flex gap-4 border-b leading-snug ${grande ? "py-5" : "py-4"} ${dark ? "border-white/25" : "border-line"}`}>
          <span aria-hidden="true" className={dark ? "text-gold" : "text-brand"}>✓</span>
          {i}
        </li>
      ))}
    </ul>
  );
}

function Abrir({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group/abrir border-b border-white/25">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-6 text-xl sm:text-2xl [&::-webkit-details-marker]:hidden">
        {title}
        <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/15 text-2xl font-light transition group-open/abrir:rotate-45">+</span>
      </summary>
      <div className="pb-8 text-lg text-white/85">{children}</div>
    </details>
  );
}

/** Todo lo que se pedirá en el formulario, para que el cliente lo vea antes de pagar. */
function IntakePreview({ form, slug }: { form: NonNullable<ReturnType<typeof formForService>>; slug: string }) {
  const steps = checklist(form, prefillFor(form, slug));
  const docs = [...new Map(steps.flatMap((st) => st.items.filter((i) => i.file && !i.label.endsWith(": Archivo"))).map((i) => [i.label, i])).values()];
  return (
    <section className="bg-black py-20 text-white sm:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <h2 className={titulo}>Lo que te vamos a pedir</h2>
        <p className="mt-6 max-w-3xl text-pretty text-lg leading-relaxed text-white/75 sm:text-xl">
          Después de crear tu cuenta llenas un formulario corto por pasos. Un abogado revisa tus datos, te contacta para confirmar tu caso y solo entonces pagas. Si algo no lo sabes, lo marcas y el abogado te ayuda.
        </p>
        <Lineas items={form.summary} dark />
        <div className="mt-12 border-t border-white/25">
          {docs.length > 0 && (
            <Abrir title="Documentos para tener a mano">
              <ul className="grid gap-x-12 gap-y-3 sm:grid-cols-2">
                {docs.map((d) => (
                  <li key={d.label}>
                    {d.label}
                    {d.conditional ? <span className="text-white/60"> (si aplica)</span> : !d.required ? <span className="text-white/60"> (si lo tienes)</span> : null}
                  </li>
                ))}
              </ul>
            </Abrir>
          )}
          <Abrir title="Ver todas las preguntas, paso por paso">
            <ol className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
              {steps.map((st, n) => (
                <li key={st.key}>
                  <p className="font-medium text-white">{n + 1}. {st.title}</p>
                  <ul className="mt-2 space-y-1.5 text-white/75">
                    {st.items.map((i, k) => (
                      <li key={k}>{i.label}{i.conditional && <span className="text-white/60"> (si aplica)</span>}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </Abrir>
        </div>
      </div>
    </section>
  );
}
