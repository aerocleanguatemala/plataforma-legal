import Link from "next/link";
import type { Metadata } from "next";
import { Jost } from "next/font/google";
import { RubroGrid } from "@/components/rubro-grid";
import { TrustNote } from "@/components/trust-note";
import { ArcoMark, DOLORES, Footer, HEAD_1, HEAD_2, PlanCards, PropHeader, STEPS, SUB, homeData } from "@/components/propuestas/shared";

const titulo = Jost({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-titulo" });
const cuerpo = Jost({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--font-cuerpo" });

export const metadata: Metadata = { title: "Propuesta · Mármol y roble", robots: { index: false } };

/** Dirección "Mármol y roble": blanco luminoso, listones de madera clara y detalles dorados. */
export default async function PropuestaMarmol() {
  const { catalog, needs, plans } = await homeData();
  return (
    <div data-tema="marmol" className={`${titulo.variable} ${cuerpo.variable} tx-marmol flex min-h-full flex-col`}>
      <PropHeader tone="light" cta="!rounded-none bg-ink text-white hover:bg-black" />
      <section className="mx-auto grid w-full max-w-6xl items-stretch gap-10 px-5 pb-20 pt-14 lg:grid-cols-[1.1fr_1fr] lg:pt-20">
        <div className="flex flex-col justify-center">
          <p className="text-xs font-medium uppercase tracking-[0.4em] text-brand">De la A a la Z</p>
          <h1 className="font-display mt-5 text-5xl font-light leading-[1.08] tracking-tight sm:text-6xl">
            {HEAD_1} <span className="font-medium">{HEAD_2}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg font-light leading-relaxed text-ink-soft">{SUB}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#necesito" className="bg-ink px-7 py-3.5 text-sm font-medium uppercase tracking-[0.18em] text-white hover:bg-black">¿Qué necesitas?</a>
            <Link href="/servicios" className="border border-ink/25 bg-white/70 px-7 py-3.5 text-sm font-medium uppercase tracking-[0.18em] hover:border-ink">Ver servicios</Link>
          </div>
          <TrustNote className="mt-7" />
        </div>

        {/* La recepción: listones de roble con el logo, sobre un mostrador de mármol */}
        <div className="relative">
          <div className="tx-roble relative h-56 sm:h-80 overflow-hidden shadow-[0_30px_60px_-30px_rgba(120,80,30,0.6)]">
            <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,rgba(255,245,220,0.55),transparent_70%)]" />
            <div className="absolute inset-0 grid place-items-center">
              <div className="flex items-center gap-3 text-[#5b4020]">
                <ArcoMark className="h-14 w-14" stroke={2} />
                <span className="font-display text-5xl font-light tracking-[0.3em]">ARCO</span>
              </div>
            </div>
          </div>
          <div className="tx-marmol relative -mt-6 mx-6 border border-white bg-white px-8 py-7 shadow-xl">
            <ul className="space-y-2 text-sm">
              {DOLORES.map((d) => (
                <li key={d} className="flex items-center gap-3"><span className="h-px w-6 bg-gold" />{d}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="necesito" className="scroll-mt-20 border-y border-line bg-white/80 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="font-display text-4xl font-light tracking-tight">¿Qué necesitas?</h2>
          <p className="mt-2 font-light text-ink-soft">Elige tu situación y te mostramos los servicios que aplican.</p>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {needs.slice(0, 9).map((n) => (
              <Link key={n.slug} href={`/necesito/${n.slug}`} className="group border-l-2 border-gold/60 bg-white py-2 pl-6 pr-4 transition hover:border-brand">
                <h3 className="font-display text-lg font-medium">{n.title}</h3>
                <p className="mt-1 text-sm font-light leading-relaxed text-ink-soft">{n.description}</p>
                <span className="mt-3 inline-block text-xs font-medium uppercase tracking-[0.2em] text-brand">Ver opciones →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-4xl font-light tracking-tight">Servicios por área</h2>
          <Link href="/servicios" className="text-xs font-medium uppercase tracking-[0.2em] text-brand">Todos los servicios →</Link>
        </div>
        <div className="mt-10"><RubroGrid rubros={catalog} /></div>
      </section>

      {plans.length > 0 && (
        <section className="tx-roble relative">
          <div className="absolute inset-0 bg-[#2a2826]/80" />
          <div className="relative mx-auto max-w-6xl px-5 py-20 text-white">
            <p className="text-xs font-medium uppercase tracking-[0.4em] text-gold">Planes mensuales</p>
            <h2 className="font-display mt-3 max-w-2xl text-4xl font-light tracking-tight sm:text-5xl">Tu departamento legal, por una cuota fija al mes.</h2>
            <div className="mt-12">
              <PlanCards plans={plans} card="tx-marmol bg-white text-ink shadow-xl" button="!rounded-none bg-ink text-white hover:bg-black" muted="text-ink-soft" />
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto w-full max-w-6xl px-5 py-20">
        <h2 className="font-display text-4xl font-light tracking-tight">Cómo funciona</h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n}>
              <span className="font-display text-5xl font-light text-gold">{s.n}</span>
              <h3 className="font-display mt-3 text-lg font-medium">{s.t}</h3>
              <p className="mt-1 text-sm font-light leading-relaxed text-ink-soft">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <Footer className="mt-auto border-t border-line bg-white" />
    </div>
  );
}
