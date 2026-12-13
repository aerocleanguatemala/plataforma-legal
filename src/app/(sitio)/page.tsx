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
const DOLORES = ["Sin andar buscando abogado", "Sin negociaciones absurdas", "Sin perder tiempo cotizando"];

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
      {/* Lobby claro (elegido por Pablo, 13 dic): mármol crema, luz LED y una pared de nogal con el arco dorado. */}
      <section className="tx-travertino relative overflow-hidden">
        <div className="luz-led" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-16 sm:pt-24 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <p className={`${eyebrow} text-brand`}>De la A a la Z, todo lo legal de tu empresa</p>
            <h1 className="mt-5 text-5xl leading-[1.05] text-ink sm:text-6xl">
              Todos tus asuntos legales, <span className="text-brand">bajo un mismo arco.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg font-light leading-relaxed text-ink-soft">
              Precio claro desde el inicio, un abogado a cargo y el avance de tu caso en tu portal, de primera mano.
              Te respondemos en menos de 24 horas.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#necesito" className={dark}>¿Qué necesitas?</a>
              <Link href="/servicios" className={darkLine}>Ver servicios</Link>
            </div>
            <ul className="mt-9 space-y-2 text-sm text-ink">
              {DOLORES.map((d) => (
                <li key={d} className="flex items-center gap-3"><span className="h-px w-6 bg-gold" />{d}</li>
              ))}
            </ul>
          </div>
          {/* Pared de nogal con luz cálida y el arco dorado, sobre un mostrador de mármol */}
          <div className="relative">
            <div className="tx-madera relative grid h-[300px] place-items-center overflow-hidden rounded-sm shadow-[0_40px_80px_-40px_rgba(40,20,5,0.8)] sm:h-[380px]">
              <div className="text-center">
                <svg viewBox="0 0 32 20" className="mx-auto h-20 w-32 text-gold drop-shadow-[0_0_14px_rgba(255,200,120,0.7)] sm:h-24 sm:w-36" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path d="M3 18a13 13 0 0 1 26 0" />
                </svg>
                <p className="font-display mt-2 text-4xl tracking-[0.35em] text-white">ARCO</p>
                <p className="mt-2 text-xs uppercase tracking-[0.35em] text-gold">De la A a la Z</p>
              </div>
            </div>
            <div className="tx-travertino relative mx-[-12px] -mt-4 h-16 rounded-sm border border-white shadow-xl">
              <div className="luz-led absolute inset-x-6 bottom-0" />
            </div>
          </div>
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
    </>
  );
}
