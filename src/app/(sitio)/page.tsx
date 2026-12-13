import Link from "next/link";
import { TrustNote } from "@/components/trust-note";
import { RubroGrid } from "@/components/rubro-grid";
import { getCatalog, getNeeds } from "@/lib/catalog";
import { NeedGrid } from "@/components/need-grid";
import { cacheLife, cacheTag } from "next/cache";
import { formatMoney } from "@/lib/quote/engine";
import { getPublicPlans } from "@/lib/subscriptions/data";

async function plans() {
  "use cache";
  cacheLife("hours");
  cacheTag("planes");
  return getPublicPlans();
}

/** Mensaje de marca (Pablo, 13 dic 2026): todo bajo un mismo sitio, sin el dolor de buscar abogado. */
const DOLORES = [
  "Sin perder tu tiempo buscando abogados",
  "Sin tener que pedir propuestas ni cotizaciones",
  "Con precios y trámites claros",
  "Con procesos rápidos y transparentes",
];

const steps = [
  { n: "01", t: "Cuéntanos qué necesitas", d: "Elige tu situación o busca el servicio. Cada uno explica qué incluye y cuánto tarda." },
  { n: "02", t: "Recibe tu cotización", d: "Con cada costo separado: honorarios, tasas e impuestos. Sin sorpresas." },
  { n: "03", t: "Un abogado lo lleva", d: "Revisamos tu caso, te confirmamos y das seguimiento desde un solo lugar." },
];

const gold = "rounded-sm bg-gold px-7 py-3.5 text-sm font-medium uppercase tracking-[0.15em] text-ink hover:bg-[#dbb977]";
const dark = "rounded-sm bg-ink px-7 py-3.5 text-sm font-medium uppercase tracking-[0.15em] text-white hover:bg-black";
const darkLine = "rounded-sm border border-ink/30 px-7 py-3.5 text-sm font-medium uppercase tracking-[0.15em] text-ink hover:border-ink";
const eyebrow = "text-xs uppercase tracking-[0.35em]";

export default async function Home() {
  const [catalog, needs, planList] = await Promise.all([getCatalog(), getNeeds(), plans()]);
  return (
    <>
      {/* Portada (Pablo, 13 dic): la pared de nogal con el arco dorado, ARCO y "LEGAL" en pequeño. */}
      <section className="tx-madera relative overflow-hidden text-white">
        <div className="relative mx-auto grid min-h-[340px] max-w-6xl place-items-center px-5 py-16 sm:min-h-[420px]">
          <div className="text-center">
            <svg viewBox="0 0 32 20" className="mx-auto h-16 w-24 text-gold drop-shadow-[0_0_14px_rgba(255,200,120,0.7)] sm:h-20 sm:w-32" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
              <path d="M3 18a13 13 0 0 1 26 0" />
            </svg>
            <h1 className="mt-2 text-4xl tracking-[0.3em] text-white sm:text-5xl">
              <span className="sr-only">ARCO, servicios legales</span>
              <span aria-hidden="true" className="pl-[0.3em]">ARCO</span>
            </h1>
            <p aria-hidden="true" className="mt-3 text-xs uppercase tracking-[0.55em] text-gold sm:text-sm">Legal</p>
          </div>
        </div>
        {/* Mostrador de mármol con luz cálida */}
        <div className="tx-travertino relative h-6 border-t border-white/60">
          <div className="luz-led absolute inset-x-0 bottom-0" />
        </div>
      </section>

      {/* El mensaje, debajo de la portada */}
      <section className="tx-travertino">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className={`${eyebrow} text-brand`}>De la A a la Z, todo lo legal de tu empresa</p>
            <h2 className="mt-5 text-5xl leading-[1.05] text-ink sm:text-6xl">
              Todos tus requisitos legales, <span className="text-brand">en un mismo sitio.</span>
            </h2>
            <p className="mt-6 max-w-xl text-lg font-light leading-relaxed text-ink-soft">
              Precio claro desde el inicio, un abogado a cargo y el avance de tu caso en tu portal, de primera mano.
              Te respondemos en menos de 24 horas.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#necesito" className={dark}>¿Qué necesitas?</a>
              <Link href="/servicios" className={darkLine}>Ver servicios</Link>
            </div>
          </div>
          <ul className="space-y-4 border-l border-gold/60 pl-8 text-ink">
            {DOLORES.map((d) => (
              <li key={d} className="font-display text-2xl">{d}</li>
            ))}
          </ul>
        </div>
      </section>
      <section id="necesito" className="scroll-mt-20 border-t border-line bg-white">
        <div className="mx-auto w-full max-w-6xl px-5 py-20">
        <div className="text-center">
          <p className={`${eyebrow} text-brand`}>Bienvenido</p>
          <h2 className="mt-3 text-4xl sm:text-5xl">¿Qué necesitas?</h2>
          <p className="mt-3 text-ink-soft">Elige tu situación y te mostramos los servicios que aplican.</p>
          <TrustNote className="mt-5 justify-center" />
        </div>
        <div className="mt-12">
          <NeedGrid needs={needs} />
        </div>
        </div>
      </section>

      <section className="tx-travertino border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-4xl">Servicios por área</h2>
            <Link href="/servicios" className="text-xs font-medium uppercase tracking-[0.2em] text-brand">Todos los servicios →</Link>
          </div>
          <div className="mt-10">
            <RubroGrid rubros={catalog} />
          </div>
        </div>
      </section>

      {planList.length > 0 && (
        <section className="tx-madera text-white">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <p className={`${eyebrow} text-gold`}>Planes mensuales</p>
            <h2 className="mt-3 max-w-2xl text-4xl sm:text-5xl">Tu departamento legal, por una cuota fija al mes.</h2>
            <p className="mt-4 max-w-2xl font-light text-white/70">Cada plan trae créditos por tipo de servicio. Pides desde tu portal y un abogado lo lleva.</p>
            <ul className="mt-12 grid gap-4 md:grid-cols-3">
              {planList.slice(0, 3).map((p, i) => (
                <li key={p.id} className={`relative flex flex-col rounded-sm border border-gold/30 bg-black/30 p-7 backdrop-blur ${i === 1 ? "md:-translate-y-3" : ""}`}>
                  {i === 1 && (
                    <span className="absolute right-6 top-6 rounded-sm bg-gold px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-ink">Más elegido</span>
                  )}
                  <h3 className="font-display text-2xl">{p.name}</h3>
                  <p className="mt-1 text-sm text-white/60">{p.description}</p>
                  <p className="mt-5 text-2xl font-medium tabular-nums">
                    {p.priceMonthly == null ? "Precio por confirmar" : <>{formatMoney(p.priceMonthly, p.currency)}<span className="text-sm font-light text-white/60"> al mes + IVA</span></>}
                  </p>
                  <ul className="mt-5 space-y-2 text-sm text-white/85">
                    {p.allowances.slice(0, 3).map((a) => (
                      <li key={a.id} className="flex gap-2">
                        <span className="text-gold" aria-hidden="true">✓</span>
                        {a.quantity == null ? "Sin límite" : a.quantity} · {a.name}{a.period === "año" ? " al año" : " al mes"}
                      </li>
                    ))}
                  </ul>
                  {p.restrictions.length > 0 && <p className="mt-3 text-xs text-white/55">Aplican restricciones.</p>}
                  <div className="mt-auto pt-7">
                    <Link href={`/planes/${p.slug}`} className={`block text-center ${gold}`}>Ver el plan</Link>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-sm font-light text-white/75">
              ¿Tu empresa necesita algo distinto?{" "}
              <Link href="/contacto?tema=plan" className="font-medium text-gold underline">Pide tu plan hecho a la medida</Link>
            </p>
          </div>
        </section>
      )}

      <section className="mx-auto w-full max-w-6xl px-5 py-20">
        <h2 className="text-center text-4xl">Cómo funciona</h2>
        <div className="mt-12 grid gap-10 sm:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="text-center">
              <span className="font-display mx-auto grid h-14 w-14 place-items-center rounded-full border border-gold text-xl text-brand">{s.n}</span>
              <h3 className="font-display mt-4 text-xl">{s.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Cierre (Pablo, 13 dic): la frase del arco va al final de la página. */}
      <section className="tx-madera text-white">
        <div className="mx-auto max-w-4xl px-5 py-20 text-center">
          <svg viewBox="0 0 32 20" className="mx-auto h-10 w-16 text-gold" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
            <path d="M3 18a13 13 0 0 1 26 0" />
          </svg>
          <h2 className="mt-5 text-4xl leading-tight sm:text-5xl">
            Todos tus asuntos legales, <span className="text-gold">bajo un mismo arco.</span>
          </h2>
          <a href="#necesito" className="mt-9 inline-block rounded-sm bg-gold px-7 py-3.5 text-sm font-medium uppercase tracking-[0.2em] text-ink hover:brightness-110">
            ¿Qué necesitas?
          </a>
        </div>
      </section>
    </>
  );
}
