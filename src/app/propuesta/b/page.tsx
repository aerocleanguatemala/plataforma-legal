import Link from "next/link";
import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { RubroGrid } from "@/components/rubro-grid";
import { TrustNote } from "@/components/trust-note";
import { ABECEDARIO, Footer, PlanCards, PropHeader, STEPS, HEAD_1, HEAD_2, SUB, DOLORES, homeData } from "@/components/propuestas/shared";

const titulo = Bricolage_Grotesque({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-titulo" });
const cuerpo = Figtree({ subsets: ["latin"], variable: "--font-cuerpo" });

export const metadata: Metadata = { title: "Propuesta B · Arcilla", robots: { index: false } };

/** Dirección B: "Arcilla". Moderno y cercano: crema, terracota, grotesca con carácter. */
export default async function PropuestaB() {
  const { catalog, needs, plans } = await homeData();
  return (
    <div data-tema="b" className={`${titulo.variable} ${cuerpo.variable} flex min-h-full flex-col bg-paper`}>
      <PropHeader tone="light" cta="bg-brand text-white hover:bg-brand-dark" />
      <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pb-20 pt-14 lg:grid-cols-[1.25fr_1fr] lg:pt-20">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-medium shadow-sm">
            <span className="h-2 w-2 rounded-full bg-brand" /> Servicios legales para empresas en Guatemala
          </p>
          <h1 className="font-display mt-6 text-5xl font-extrabold leading-[0.98] tracking-tight sm:text-[4.6rem]">
            {HEAD_1} <span className="text-brand">{HEAD_2}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
            {SUB}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#necesito" className="rounded-full bg-ink px-6 py-3.5 font-semibold text-white hover:bg-black">¿Qué necesitas? →</a>
            <Link href="/servicios" className="rounded-full border-2 border-ink px-6 py-3 font-semibold hover:bg-ink hover:text-white">Ver todos los servicios</Link>
          </div>
          <ul className="mt-7 flex flex-wrap gap-2 text-sm font-medium">
            {DOLORES.map((d) => <li key={d} className="rounded-full border border-ink/15 bg-white px-3.5 py-1.5"><span className="mr-1.5 text-brand">✕</span>{d}</li>)}
          </ul>
          <TrustNote className="mt-5" />
        </div>

        {/* El arco: de la A a la Z */}
        <div className="relative mx-auto w-full max-w-md">
          <div className="rounded-t-[999px] rounded-b-3xl bg-brand px-8 pb-8 pt-24 text-white shadow-2xl shadow-brand/30">
            <p className="font-display text-center text-sm font-semibold uppercase tracking-[0.3em] text-white/80">De la A a la Z</p>
            <ul className="mt-6 space-y-2.5">
              {ABECEDARIO.slice(0, 7).map(([l, s]) => (
                <li key={l} className="flex items-center gap-4 rounded-2xl bg-white/10 px-4 py-2.5">
                  <span className="font-display w-6 text-2xl font-extrabold">{l}</span>
                  <span className="text-[15px] font-medium">{s}</span>
                </li>
              ))}
              <li className="flex items-center gap-4 rounded-2xl bg-white px-4 py-2.5 text-ink">
                <span className="font-display w-6 text-2xl font-extrabold text-brand">Z</span>
                <span className="text-[15px] font-semibold">…y todo lo que venga.</span>
              </li>
            </ul>
          </div>
          <span className="font-display absolute -left-5 -top-3 rotate-[-8deg] rounded-2xl bg-gold px-4 py-2 text-sm font-bold text-ink shadow-lg">Precio claro desde el inicio</span>
        </div>
      </section>

      <section id="necesito" className="scroll-mt-20 bg-white">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">¿Qué necesitas?</h2>
          <p className="mt-2 text-lg text-ink-soft">Elige tu situación y te mostramos los servicios que aplican.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {needs.slice(0, 8).map((n, i) => (
              <Link key={n.slug} href={`/necesito/${n.slug}`}
                className={`group flex flex-col rounded-3xl p-6 transition hover:-translate-y-1 ${i === 0 ? "bg-brand text-white" : "bg-paper"}`}>
                <h3 className="font-display text-xl font-bold leading-tight">{n.title}</h3>
                <p className={`mt-2 flex-1 text-sm leading-relaxed ${i === 0 ? "text-white/80" : "text-ink-soft"}`}>{n.description}</p>
                <span className={`mt-5 grid h-10 w-10 place-items-center rounded-full text-lg transition group-hover:translate-x-1 ${i === 0 ? "bg-white text-brand" : "bg-ink text-white"}`}>→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Servicios por área</h2>
          <Link href="/servicios" className="font-semibold text-brand">Todos los servicios →</Link>
        </div>
        <div className="mt-10"><RubroGrid rubros={catalog} /></div>
      </section>

      {plans.length > 0 && (
        <section className="mx-3 rounded-[2.5rem] bg-ink text-white sm:mx-6">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <p className="font-display text-sm font-bold uppercase tracking-[0.25em] text-gold">Planes mensuales</p>
            <h2 className="font-display mt-3 max-w-2xl text-4xl font-extrabold tracking-tight sm:text-5xl">Tu departamento legal, por una cuota fija al mes.</h2>
            <div className="mt-12">
              <PlanCards plans={plans} card="rounded-3xl bg-white text-ink" button="bg-brand text-white hover:bg-brand-dark" muted="text-ink-soft" />
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto w-full max-w-6xl px-5 py-20">
        <h2 className="font-display text-4xl font-extrabold tracking-tight">Cómo funciona</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="rounded-3xl bg-white p-7">
              <span className="font-display text-5xl font-extrabold text-brand/25">{s.n}</span>
              <h3 className="font-display mt-3 text-lg font-bold">{s.t}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <Footer className="mt-auto border-t border-line" />
    </div>
  );
}
