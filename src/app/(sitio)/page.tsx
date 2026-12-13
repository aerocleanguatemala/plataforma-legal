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
const goldLine = "rounded-sm border border-gold/60 px-7 py-3.5 text-sm font-medium uppercase tracking-[0.15em] text-gold hover:bg-gold/10";
const eyebrow = "text-xs uppercase tracking-[0.35em]";

/** Arcos de latón con luz cálida: un arco tipo puente que une la A con la Z. */
function Arcos({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 320" className={className} fill="none" aria-hidden="true">
      <defs>
        <filter id="brillo" x="-20%" y="-30%" width="140%" height="160%">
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
        <path d="M20 300a280 280 0 0 1 560 0" strokeWidth="9" />
        <path d="M100 300a200 200 0 0 1 400 0" strokeWidth="7" />
        <path d="M180 300a120 120 0 0 1 240 0" strokeWidth="5" />
      </g>
      <text x="14" y="318" fill="#c9a463" fontSize="22" fontFamily="var(--font-marcellus)">A</text>
      <text x="572" y="318" fill="#c9a463" fontSize="22" fontFamily="var(--font-marcellus)">Z</text>
    </svg>
  );
}

export default async function Home() {
  const [catalog, needs, planList] = await Promise.all([getCatalog(), getNeeds(), plans()]);
  return (
    <>
      <section className="tx-madera relative overflow-hidden text-white">
        <div className="relative mx-auto grid max-w-6xl gap-10 px-5 pt-16 sm:pt-24 lg:grid-cols-[1.1fr_1fr]">
          <div className="pb-16">
            <p className={`${eyebrow} text-gold`}>De la A a la Z, todo lo legal de tu empresa</p>
            <h1 className="mt-5 text-5xl leading-[1.05] sm:text-6xl">
              Todos tus asuntos legales, <span className="text-gold">bajo un mismo arco.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg font-light leading-relaxed text-white/75">
              Precio claro desde el inicio, un abogado a cargo y el avance de tu caso en tu portal, de primera mano.
              Te respondemos en menos de 24 horas.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#necesito" className={gold}>¿Qué necesitas?</a>
              <Link href="/servicios" className={goldLine}>Ver servicios</Link>
            </div>
            <Arcos className="mt-12 w-full max-w-md opacity-90 lg:hidden" />
          </div>
          {/* Espejo con arco dorado y luz cálida, como en los lobbies de referencia */}
          <div className="relative hidden self-end lg:block">
            <div className="tx-travertino relative mx-auto h-[420px] w-[300px] overflow-hidden rounded-t-full border-[3px] border-gold shadow-[0_0_60px_rgba(255,200,120,0.35)]">
              <div className="absolute inset-0 bg-[radial-gradient(70%_50%_at_50%_30%,rgba(255,240,210,0.9),transparent_70%)]" />
              <div className="absolute inset-x-0 bottom-0 p-8 text-center text-ink">
                <p className="font-display text-3xl leading-tight">De la A a la Z.</p>
                <p className="mt-2 text-sm text-ink-soft">Sociedades, contratos, marcas, cobros, laboral, SAT y más, con un solo equipo.</p>
              </div>
            </div>
          </div>
        </div>
        <div className="luz-led relative" />
        {/* El mostrador: una barra negra con los compromisos */}
        <div className="relative border-t border-gold/30 bg-[#121010]">
          <ul className="mx-auto grid max-w-6xl gap-4 px-5 py-6 text-sm sm:grid-cols-3">
            {DOLORES.map((d) => (
              <li key={d} className="flex items-center gap-3 text-white/85"><span className="h-px w-6 bg-gold" />{d}</li>
            ))}
          </ul>
        </div>
      </section>

      <section id="necesito" className="tx-travertino scroll-mt-20">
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

      <section className="border-y border-line bg-white">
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
