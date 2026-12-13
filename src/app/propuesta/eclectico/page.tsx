import Link from "next/link";
import type { Metadata } from "next";
import { DM_Serif_Display, DM_Sans } from "next/font/google";
import { RubroGrid } from "@/components/rubro-grid";
import { TrustNote } from "@/components/trust-note";
import { DOLORES, Footer, HEAD_1, HEAD_2, PlanCards, PropHeader, STEPS, SUB, homeData } from "@/components/propuestas/shared";

const titulo = DM_Serif_Display({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-titulo" });
const cuerpo = DM_Sans({ subsets: ["latin"], variable: "--font-cuerpo" });

export const metadata: Metadata = { title: "Propuesta · Ecléctico con arcos", robots: { index: false } };

/** Arco con luz ámbar por dentro, como el mostrador de la tercera referencia. */
function ArcoLuz({ letter, className = "" }: { letter: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-t-full border-[6px] border-[#3a2618] bg-[radial-gradient(80%_60%_at_50%_60%,#ffd27a,#f0a83c_45%,#b8641c)] shadow-[0_0_40px_rgba(240,168,60,0.45)] ${className}`}>
      <span className="font-display absolute inset-x-0 bottom-3 text-center text-3xl text-[#3a2618]/80">{letter}</span>
    </div>
  );
}

/** Dirección "Ecléctico": pared azul petróleo, madera oscura, arcos iluminados y piso geométrico. */
export default async function PropuestaEclectico() {
  const { catalog, needs, plans } = await homeData();
  return (
    <div data-tema="eclectico" className={`${titulo.variable} ${cuerpo.variable} flex min-h-full flex-col bg-paper`}>
      <PropHeader tone="light" cta="bg-brand text-white hover:bg-brand-dark" />
      <section className="relative overflow-hidden bg-brand text-white">
        <div className="absolute inset-0 bg-[radial-gradient(70%_80%_at_80%_20%,rgba(255,255,255,0.12),transparent_60%)]" />
        <div className="relative mx-auto grid max-w-6xl items-end gap-10 px-5 pt-16 lg:grid-cols-[1.2fr_1fr] lg:pt-24">
          <div className="lg:pb-20">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-sm">
              <span className="h-2 w-2 rounded-full bg-gold" /> Servicios legales para empresas en Guatemala
            </p>
            <h1 className="font-display mt-6 text-5xl leading-[1.02] sm:text-[4.3rem]">
              {HEAD_1} <em className="text-gold">{HEAD_2}</em>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/80">{SUB}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#necesito" className="rounded-full bg-gold px-6 py-3.5 font-semibold text-[#3a2618] hover:bg-[#f5b95c]">¿Qué necesitas?</a>
              <Link href="/servicios" className="rounded-full border border-white/40 px-6 py-3.5 font-semibold hover:bg-white/10">Ver todos los servicios</Link>
            </div>
          </div>
          {/* Mostrador de madera con arcos iluminados: de la A a la Z */}
          <div className="rounded-t-2xl bg-[#3a2618] p-4 pb-0 shadow-2xl sm:p-5 sm:pb-0">
            <div className="grid grid-cols-4 gap-3">
              {["A", "·", "·", "Z"].map((l, i) => <ArcoLuz key={i} letter={l} className="h-32 sm:h-48" />)}
            </div>
            <p className="py-4 text-center text-xs uppercase tracking-[0.35em] text-gold">De la A a la Z</p>
          </div>
        </div>
      </section>
      <div className="tx-piso h-10" aria-hidden="true" />

      <section className="bg-white">
        <ul className="mx-auto flex max-w-6xl flex-wrap justify-center gap-x-10 gap-y-3 px-5 py-7 text-sm font-semibold">
          {DOLORES.map((d) => <li key={d} className="flex items-center gap-2"><span className="grid h-5 w-5 place-items-center rounded-full bg-gold text-[10px] text-[#3a2618]">✕</span>{d}</li>)}
        </ul>
      </section>

      <section id="necesito" className="mx-auto w-full max-w-6xl scroll-mt-20 px-5 py-20">
        <h2 className="font-display text-4xl sm:text-5xl">¿Qué necesitas?</h2>
        <p className="mt-2 text-ink-soft">Elige tu situación y te mostramos los servicios que aplican.</p>
        <TrustNote className="mt-4" />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {needs.slice(0, 9).map((n) => (
            <Link key={n.slug} href={`/necesito/${n.slug}`} className="group flex flex-col rounded-t-[7rem] rounded-b-2xl border border-line bg-white px-7 pb-6 pt-14 text-center transition hover:-translate-y-1 hover:border-gold hover:shadow-[0_20px_40px_-20px_rgba(240,168,60,0.6)]">
              <h3 className="font-display text-2xl leading-tight">{n.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">{n.description}</p>
              <span className="mt-4 text-sm font-semibold text-brand">Ver opciones →</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-4xl sm:text-5xl">Servicios por área</h2>
            <Link href="/servicios" className="font-semibold text-brand">Todos los servicios →</Link>
          </div>
          <div className="mt-10"><RubroGrid rubros={catalog} /></div>
        </div>
      </section>

      {plans.length > 0 && (
        <section className="tx-madera text-white">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">Planes mensuales</p>
            <h2 className="font-display mt-3 max-w-2xl text-4xl sm:text-5xl">Tu departamento legal, por una cuota fija al mes.</h2>
            <div className="mt-12">
              <PlanCards plans={plans} card="rounded-3xl bg-white text-ink" button="bg-brand text-white hover:bg-brand-dark" muted="text-ink-soft" />
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto w-full max-w-6xl px-5 py-20">
        <h2 className="font-display text-4xl">Cómo funciona</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="rounded-3xl bg-white p-7">
              <span className="font-display text-4xl text-gold">{s.n}</span>
              <h3 className="font-display mt-2 text-2xl">{s.t}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="tx-piso h-6" aria-hidden="true" />
      <Footer className="bg-brand text-white" />
    </div>
  );
}
