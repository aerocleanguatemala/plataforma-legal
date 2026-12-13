import Link from "next/link";
import type { Metadata } from "next";
import { Marcellus, Jost } from "next/font/google";
import { RubroGrid } from "@/components/rubro-grid";
import { TrustNote } from "@/components/trust-note";
import { DOLORES, Footer, HEAD_1, HEAD_2, PlanCards, PropHeader, STEPS, SUB, TAGLINE, homeData } from "@/components/propuestas/shared";

const titulo = Marcellus({ subsets: ["latin"], weight: "400", variable: "--font-titulo" });
const cuerpo = Jost({ subsets: ["latin"], variable: "--font-cuerpo" });

export const metadata: Metadata = { title: "Propuesta · Lobby de madera y latón", robots: { index: false } };

/** Anillos de luz dorada, como la lámpara de la primera referencia. */
function Anillos({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 300" className={className} fill="none" aria-hidden="true">
      <defs>
        <filter id="brillo" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <linearGradient id="laton" x1="0" x2="1">
          <stop offset="0" stopColor="#8f6c33" />
          <stop offset=".5" stopColor="#f3d79a" />
          <stop offset="1" stopColor="#8f6c33" />
        </linearGradient>
      </defs>
      <g filter="url(#brillo)" stroke="url(#laton)">
        <ellipse cx="300" cy="80" rx="280" ry="52" strokeWidth="9" />
        <ellipse cx="300" cy="150" rx="200" ry="38" strokeWidth="8" />
        <ellipse cx="300" cy="210" rx="130" ry="25" strokeWidth="7" />
      </g>
      <g stroke="#c9a463" strokeOpacity=".35" strokeWidth="1">
        <path d="M300 0v185M150 0v130M450 0v130" />
      </g>
    </svg>
  );
}

/** Dirección "Lobby": madera oscura, pared de cobre y latón con luz cálida. */
export default async function PropuestaLobby() {
  const { catalog, needs, plans } = await homeData();
  return (
    <div data-tema="lobby" className={`${titulo.variable} ${cuerpo.variable} flex min-h-full flex-col bg-paper`}>
      <section className="tx-madera relative overflow-hidden text-white">
        <PropHeader tone="dark" cta="bg-gold text-ink hover:bg-[#dbb977]" />
        <Anillos className="pointer-events-none absolute left-1/2 top-16 w-[900px] max-w-none -translate-x-1/2 opacity-90 lg:left-auto lg:right-[-140px] lg:translate-x-0" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-5 pb-0 pt-56 lg:grid-cols-[1.1fr_1fr] lg:pt-44">
          <div className="pb-16">
            <p className="text-xs uppercase tracking-[0.35em] text-gold">{TAGLINE.replace(".", "")}</p>
            <h1 className="font-display mt-5 text-5xl leading-[1.05] sm:text-6xl">
              {HEAD_1} <span className="text-gold">{HEAD_2}</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg font-light leading-relaxed text-white/75">{SUB}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#necesito" className="rounded-sm bg-gold px-7 py-3.5 text-sm font-medium uppercase tracking-[0.15em] text-ink hover:bg-[#dbb977]">¿Qué necesitas?</a>
              <Link href="/servicios" className="rounded-sm border border-gold/60 px-7 py-3.5 text-sm font-medium uppercase tracking-[0.15em] text-gold hover:bg-gold/10">Ver servicios</Link>
            </div>
          </div>
          {/* Pared de cobre */}
          <div className="tx-cobre relative hidden min-h-[360px] self-end rounded-t-sm shadow-[inset_0_40px_80px_rgba(255,210,150,0.25)] lg:block">
            <div className="absolute inset-x-8 bottom-10">
              <p className="font-display text-3xl leading-tight text-white/95">De la A a la Z.</p>
              <p className="mt-2 text-sm text-white/80">Sociedades, contratos, marcas, cobros, laboral, SAT y más, con un solo equipo.</p>
            </div>
          </div>
        </div>
        {/* El mostrador: una barra negra con los compromisos */}
        <div className="relative border-t border-gold/30 bg-[#121010]">
          <ul className="mx-auto grid max-w-6xl gap-4 px-5 py-6 text-sm sm:grid-cols-3">
            {DOLORES.map((d) => (
              <li key={d} className="flex items-center gap-3 text-white/85">
                <span className="h-px w-6 bg-gold" />{d}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="necesito" className="mx-auto w-full max-w-6xl scroll-mt-20 px-5 py-20">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-brand">Bienvenido</p>
          <h2 className="font-display mt-3 text-4xl sm:text-5xl">¿Qué necesitas?</h2>
          <p className="mt-3 text-ink-soft">Elige tu situación y te mostramos los servicios que aplican.</p>
          <TrustNote className="mt-5 justify-center" />
        </div>
        <div className="mt-12 grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {needs.slice(0, 9).map((n) => (
            <Link key={n.slug} href={`/necesito/${n.slug}`} className="group bg-white p-7 transition hover:bg-[#fbf7ef]">
              <h3 className="font-display text-xl">{n.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{n.description}</p>
              <span className="mt-4 inline-block text-xs font-medium uppercase tracking-[0.2em] text-brand">Ver opciones <span className="inline-block transition group-hover:translate-x-1">→</span></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-4xl">Servicios por área</h2>
            <Link href="/servicios" className="text-xs font-medium uppercase tracking-[0.2em] text-brand">Todos los servicios →</Link>
          </div>
          <div className="mt-10"><RubroGrid rubros={catalog} /></div>
        </div>
      </section>

      {plans.length > 0 && (
        <section className="tx-madera text-white">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <p className="text-xs uppercase tracking-[0.35em] text-gold">Planes mensuales</p>
            <h2 className="font-display mt-3 max-w-2xl text-4xl sm:text-5xl">Tu departamento legal, por una cuota fija al mes.</h2>
            <div className="mt-12">
              <PlanCards plans={plans} card="rounded-sm border border-gold/30 bg-black/30 backdrop-blur" button="!rounded-sm bg-gold text-ink hover:bg-[#dbb977]" muted="text-white/60" />
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto w-full max-w-6xl px-5 py-20">
        <h2 className="font-display text-center text-4xl">Cómo funciona</h2>
        <div className="mt-12 grid gap-10 sm:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="text-center">
              <span className="font-display mx-auto grid h-14 w-14 place-items-center rounded-full border border-gold text-xl text-brand">{s.n}</span>
              <h3 className="font-display mt-4 text-xl">{s.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <Footer className="mt-auto bg-[#121010] text-white" />
    </div>
  );
}
