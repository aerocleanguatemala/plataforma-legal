import Link from "next/link";
import type { Metadata } from "next";
import { Sora, Inter } from "next/font/google";
import { RubroGrid } from "@/components/rubro-grid";
import { ABECEDARIO, ArcoMark, DOLORES, Footer, HEAD_1, HEAD_2, PlanCards, PropHeader, STEPS, SUB, homeData } from "@/components/propuestas/shared";

const titulo = Sora({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-titulo" });
const cuerpo = Inter({ subsets: ["latin"], variable: "--font-cuerpo" });

export const metadata: Metadata = { title: "Propuesta C · Petróleo y coral", robots: { index: false } };

/** Dirección C: "Petróleo y coral". Tecnológico y ágil: verde petróleo, coral, mosaico tipo producto. */
export default async function PropuestaC() {
  const { catalog, needs, plans } = await homeData();
  return (
    <div data-tema="c" className={`${titulo.variable} ${cuerpo.variable} flex min-h-full flex-col bg-white`}>
      <PropHeader tone="light" cta="bg-brand text-white hover:bg-brand-dark" />
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(60%_60%_at_50%_0%,#fde9e3_0%,transparent_70%)]" />
        <div className="relative mx-auto max-w-6xl px-5 pb-10 pt-16 text-center sm:pt-24">
          <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-ink">
            <span className="rounded-full bg-ink px-2 py-0.5 text-[10px] uppercase tracking-wider text-white">Nuevo</span>
            Servicios legales en línea para empresas en Guatemala
          </p>
          <h1 className="font-display mx-auto mt-6 max-w-4xl text-4xl font-semibold leading-[1.05] tracking-tight sm:text-[4.2rem]">
            {HEAD_1} <span className="bg-gradient-to-r from-brand to-[#ff8a6b] bg-clip-text text-transparent">{HEAD_2}</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft">{SUB}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#necesito" className="rounded-xl bg-ink px-6 py-3.5 font-semibold text-white shadow-lg shadow-ink/20 hover:bg-black">Empezar ahora</a>
            <Link href="/servicios" className="rounded-xl border border-line bg-white px-6 py-3.5 font-semibold hover:border-ink/30">Ver precios</Link>
          </div>
        </div>

        {/* Mosaico: lo que resuelve la plataforma */}
        <div className="relative mx-auto grid max-w-6xl gap-4 px-5 pb-20 md:grid-cols-6">
          <div className="relative overflow-hidden rounded-3xl bg-ink p-7 text-white md:col-span-3 md:row-span-2">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.25em] text-gold">De la A a la Z</p>
            <p className="font-display mt-3 text-3xl font-semibold leading-tight">Todo lo legal de tu empresa cabe aquí.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {ABECEDARIO.map(([l, s]) => (
                <span key={l} className="rounded-full bg-white/10 px-3 py-1.5 text-sm"><b className="text-gold">{l}</b> {s}</span>
              ))}
              <span className="rounded-full bg-gold px-3 py-1.5 text-sm font-semibold text-ink"><b>Z</b> …y lo que venga</span>
            </div>
            <ArcoMark className="absolute -bottom-10 -right-6 h-56 w-56 text-white/[0.06]" stroke={1.6} />
          </div>
          <div className="rounded-3xl border border-line bg-white p-6 md:col-span-3">
            <p className="text-sm font-semibold text-brand">Precio claro</p>
            <p className="font-display mt-1 text-xl font-semibold">Sabes cuánto pagas antes de empezar</p>
            <div className="mt-4 space-y-1.5 rounded-2xl bg-paper p-4 text-sm tabular-nums">
              <div className="flex justify-between"><span className="text-ink-soft">Honorarios</span><span>Q 2,500.00</span></div>
              <div className="flex justify-between"><span className="text-ink-soft">Tasas registrales</span><span>Q 275.00</span></div>
              <div className="flex justify-between"><span className="text-ink-soft">IVA (sobre honorarios)</span><span>Q 300.00</span></div>
              <div className="flex justify-between border-t border-line pt-1.5 font-semibold"><span>Total</span><span>Q 3,075.00</span></div>
              <p className="pt-1 text-[11px] text-ink-soft">Cifras de ejemplo, solo ilustrativas.</p>
            </div>
          </div>
          <div className="rounded-3xl bg-brand-soft p-6 md:col-span-2">
            <p className="text-sm font-semibold text-brand">Sigue tu caso</p>
            <p className="font-display mt-1 text-lg font-semibold">De primera mano, en tu portal</p>
            <ol className="mt-4 space-y-2 text-sm">
              {["Recibida", "Revisión de datos", "En trámite", "Lista para firma"].map((f, i) => (
                <li key={f} className="flex items-center gap-2">
                  <span className={`grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold ${i < 2 ? "bg-brand text-white" : i === 2 ? "border-2 border-brand bg-white" : "border border-ink/20 bg-white"}`}>{i < 2 ? "✓" : ""}</span>
                  <span className={i > 2 ? "text-ink-soft" : ""}>{f}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex flex-col justify-between rounded-3xl border border-line bg-white p-6 md:col-span-1">
            <p className="font-display text-4xl font-semibold text-brand">24 h</p>
            <p className="text-sm text-ink-soft">o menos para responderte</p>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-paper">
        <ul className="mx-auto flex max-w-6xl flex-wrap justify-center gap-x-10 gap-y-3 px-5 py-6 text-sm font-semibold">
          {DOLORES.map((d) => <li key={d} className="flex items-center gap-2"><span className="grid h-5 w-5 place-items-center rounded-full bg-brand text-[10px] text-white">✕</span>{d}</li>)}
        </ul>
      </section>

      <section id="necesito" className="mx-auto w-full max-w-6xl scroll-mt-20 px-5 py-20">
        <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">¿Qué necesitas?</h2>
        <p className="mt-2 text-ink-soft">Elige tu situación y te mostramos los servicios que aplican.</p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {needs.slice(0, 8).map((n) => (
            <Link key={n.slug} href={`/necesito/${n.slug}`} className="group rounded-2xl border border-line bg-white p-5 transition hover:border-brand hover:shadow-xl hover:shadow-brand/10">
              <h3 className="font-display font-semibold leading-snug">{n.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{n.description}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand">Ver opciones <span className="transition group-hover:translate-x-1">→</span></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Servicios por área</h2>
            <Link href="/servicios" className="text-sm font-semibold text-brand">Todos los servicios →</Link>
          </div>
          <div className="mt-8"><RubroGrid rubros={catalog} /></div>
        </div>
      </section>

      {plans.length > 0 && (
        <section className="mx-auto w-full max-w-6xl px-5 py-20">
          <div className="text-center">
            <p className="text-sm font-semibold text-brand">Planes mensuales</p>
            <h2 className="font-display mx-auto mt-2 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Tu departamento legal, por una cuota fija al mes.</h2>
          </div>
          <div className="mt-12">
            <PlanCards plans={plans} card="rounded-3xl border border-line bg-white shadow-sm [&:nth-child(2)]:bg-ink [&:nth-child(2)]:text-white [&:nth-child(2)_p]:text-white/70" button="bg-ink text-white hover:bg-black [li:nth-child(2)_&]:bg-brand" muted="text-ink-soft" />
          </div>
        </section>
      )}

      <section className="bg-ink text-white">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Cómo funciona</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="rounded-3xl bg-white/[0.06] p-7">
                <span className="font-display text-sm font-semibold text-gold">{s.n}</span>
                <h3 className="font-display mt-3 text-lg font-semibold">{s.t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-white/65">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer className="mt-auto" />
    </div>
  );
}
