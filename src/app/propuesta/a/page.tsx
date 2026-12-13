import Link from "next/link";
import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { RubroGrid } from "@/components/rubro-grid";
import { TrustNote } from "@/components/trust-note";
import { ABECEDARIO, Footer, PlanCards, PropHeader, STEPS, HEAD_1, HEAD_2, SUB, DOLORES, TAGLINE, homeData } from "@/components/propuestas/shared";

const titulo = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600", "700"], style: ["normal", "italic"], variable: "--font-titulo" });
const cuerpo = Manrope({ subsets: ["latin"], variable: "--font-cuerpo" });

export const metadata: Metadata = { title: "Propuesta A · Medianoche y latón", robots: { index: false } };

/** Dirección A: "Medianoche y latón". Exclusivo y confiable: azul noche, latón, serif clásica. */
export default async function PropuestaA() {
  const { catalog, needs, plans } = await homeData();
  const total = catalog.reduce((n, c) => n + c.count, 0);
  return (
    <div data-tema="a" className={`${titulo.variable} ${cuerpo.variable} flex min-h-full flex-col bg-white`}>
      <section className="relative overflow-hidden bg-ink text-white">
        <PropHeader tone="dark" cta="bg-gold text-ink hover:bg-[#d8b46f]" />
        <svg viewBox="0 0 600 600" className="pointer-events-none absolute -right-40 top-10 h-[680px] w-[680px] text-gold/25 lg:right-[-60px]" fill="none" stroke="currentColor" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${120 + i * 40} 600V${300 - i * 0}a${180 - i * 40} ${180 - i * 40} 0 0 1 ${360 - i * 80} 0v300`} strokeWidth={i === 0 ? 1.6 : 1} />
          ))}
          <text x="96" y="590" fill="currentColor" stroke="none" fontSize="34" fontFamily="var(--font-titulo)">A</text>
          <text x="484" y="590" fill="currentColor" stroke="none" fontSize="34" fontFamily="var(--font-titulo)">Z</text>
        </svg>
        <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-28 sm:pb-24 sm:pt-48">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-gold">
            <span className="h-px w-10 bg-gold" /> {TAGLINE.replace(".", "")}
          </p>
          <h1 className="font-display mt-6 max-w-3xl text-5xl font-semibold leading-[1.02] sm:text-7xl">
            {HEAD_1} <em className="font-medium text-gold">{HEAD_2}</em>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/70">
            {SUB}
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/85">
            {DOLORES.map((d) => <li key={d} className="flex items-center gap-2"><span className="text-gold">—</span>{d}</li>)}
          </ul>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href="#necesito" className="rounded-full bg-gold px-6 py-3.5 font-semibold text-ink hover:bg-[#d8b46f]">¿Qué necesitas?</a>
            <Link href="/servicios" className="rounded-full border border-white/25 px-6 py-3.5 font-medium text-white hover:border-white/60">Ver todos los servicios</Link>
          </div>
          <div className="mt-16 grid max-w-3xl grid-cols-3 gap-6 border-t border-white/15 pt-8 text-sm">
            <div><p className="font-display text-4xl text-gold">{total}</p><p className="mt-1 text-white/60">servicios en el catálogo</p></div>
            <div><p className="font-display text-4xl text-gold">24 h</p><p className="mt-1 text-white/60">para responderte</p></div>
            <div><p className="font-display text-4xl text-gold">100 %</p><p className="mt-1 text-white/60">confidencial</p></div>
          </div>
        </div>
      </section>

      <section id="necesito" className="mx-auto w-full max-w-6xl scroll-mt-20 px-5 py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand">Empieza aquí</p>
            <h2 className="font-display mt-3 text-5xl font-semibold leading-none">¿Qué necesitas?</h2>
            <p className="mt-4 text-ink-soft">Elige tu situación y te mostramos los servicios que aplican.</p>
            <TrustNote className="mt-6 flex-col !gap-y-3" />
          </div>
          <ol className="grid border-t border-line sm:grid-cols-2 sm:gap-x-10">
            {needs.slice(0, 8).map((n, i) => (
              <li key={n.slug} className="border-b border-line">
                <Link href={`/necesito/${n.slug}`} className="group flex gap-5 py-5">
                  <span className="font-display pt-0.5 text-2xl text-brand">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="block font-semibold group-hover:text-brand">{n.title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-ink-soft">{n.description}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand">De la A a la Z</p>
              <h2 className="font-display mt-3 text-5xl font-semibold leading-none">Todo lo legal de tu empresa</h2>
            </div>
            <p className="mt-5 flex max-w-4xl flex-wrap gap-x-5 gap-y-1 text-sm text-ink-soft">
              {ABECEDARIO.map(([l, s]) => <span key={l}><b className="font-display text-base text-brand">{l}</b> {s}</span>)}
            </p>
          </div>
          <div className="mt-10"><RubroGrid rubros={catalog} /></div>
        </div>
      </section>

      {plans.length > 0 && (
        <section className="bg-ink text-white">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Planes mensuales</p>
            <h2 className="font-display mt-3 max-w-2xl text-5xl font-semibold leading-none">Tu departamento legal, por una cuota fija al mes.</h2>
            <div className="mt-12">
              <PlanCards plans={plans} card="rounded-3xl border border-white/15 bg-white/[0.03]" button="bg-gold text-ink hover:bg-[#d8b46f]" muted="text-white/60" />
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto w-full max-w-6xl px-5 py-20">
        <h2 className="font-display text-5xl font-semibold">Cómo funciona</h2>
        <div className="mt-10 grid gap-10 sm:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="border-t-2 border-brand pt-5">
              <span className="font-display text-3xl text-brand">{s.n}</span>
              <h3 className="mt-2 font-semibold">{s.t}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <Footer className="mt-auto bg-ink text-white" />
    </div>
  );
}
