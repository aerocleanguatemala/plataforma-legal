import Link from "next/link";
import { TrustNote } from "@/components/trust-note";
import { RubroGrid } from "@/components/rubro-grid";
import { getCatalog, getNeeds } from "@/lib/catalog";
import { NeedGrid } from "@/components/need-grid";
import { cacheLife, cacheTag } from "next/cache";
import { formatMoney } from "@/lib/quote/engine";
import { getPublicPlans } from "@/lib/subscriptions/data";
import { ArcoMark } from "@/components/brand-mark";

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

const cta = "bg-ink px-7 py-3.5 text-sm font-medium uppercase tracking-[0.18em] text-white hover:bg-black";
const ctaLine = "border border-ink/25 bg-white/70 px-7 py-3.5 text-sm font-medium uppercase tracking-[0.18em] hover:border-ink";
const eyebrow = "text-xs font-medium uppercase tracking-[0.4em] text-brand";

export default async function Home() {
  const [catalog, needs, planList] = await Promise.all([getCatalog(), getNeeds(), plans()]);
  return (
    <>
      <section className="mx-auto grid w-full max-w-6xl items-stretch gap-10 px-5 pb-20 pt-14 lg:grid-cols-[1.1fr_1fr] lg:pt-20">
        <div className="flex flex-col justify-center">
          <p className={eyebrow}>De la A a la Z</p>
          <h1 className="mt-5 text-5xl font-light leading-[1.08] tracking-tight sm:text-6xl">
            Todos tus asuntos legales, <span className="font-medium">bajo un mismo arco.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg font-light leading-relaxed text-ink-soft">
            Precio claro desde el inicio, un abogado a cargo y el avance de tu caso en tu portal, de primera mano.
            Te respondemos en menos de 24 horas.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#necesito" className={cta}>¿Qué necesitas?</a>
            <Link href="/servicios" className={ctaLine}>Ver servicios</Link>
          </div>
          <TrustNote className="mt-7" />
        </div>

        {/* La recepción: listones de roble con el logo, sobre un mostrador de mármol */}
        <div className="relative">
          <div className="tx-roble relative h-56 overflow-hidden shadow-[0_30px_60px_-30px_rgba(120,80,30,0.6)] sm:h-80">
            <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,rgba(255,245,220,0.55),transparent_70%)]" />
            <div className="absolute inset-0 grid place-items-center">
              <div className="flex items-center gap-3 text-[#5b4020]">
                <ArcoMark className="h-12 w-12 sm:h-14 sm:w-14" stroke={2} />
                <span className="text-4xl font-light tracking-[0.3em] sm:text-5xl">ARCO</span>
              </div>
            </div>
          </div>
          <div className="tx-marmol relative mx-6 -mt-6 border border-white px-8 py-7 shadow-xl">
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
          <h2 className="text-4xl font-light tracking-tight">¿Qué necesitas?</h2>
          <p className="mt-2 font-light text-ink-soft">Elige tu situación y te mostramos los servicios que aplican.</p>
          <div className="mt-10">
            <NeedGrid needs={needs} />
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-4xl font-light tracking-tight">Servicios por área</h2>
          <Link href="/servicios" className="text-xs font-medium uppercase tracking-[0.2em] text-brand">Todos los servicios →</Link>
        </div>
        <div className="mt-10">
          <RubroGrid rubros={catalog} />
        </div>
      </section>

      {planList.length > 0 && (
        <section className="tx-roble relative">
          <div className="absolute inset-0 bg-[#2a2826]/80" />
          <div className="relative mx-auto max-w-6xl px-5 py-20 text-white">
            <p className="text-xs font-medium uppercase tracking-[0.4em] text-gold">Planes mensuales</p>
            <h2 className="mt-3 max-w-2xl text-4xl font-light tracking-tight sm:text-5xl">Tu departamento legal, por una cuota fija al mes.</h2>
            <p className="mt-4 max-w-2xl font-light text-white/75">Cada plan trae créditos por tipo de servicio. Pides desde tu portal y un abogado lo lleva.</p>
            <ul className="mt-12 grid gap-4 md:grid-cols-3">
              {planList.slice(0, 3).map((p, i) => (
                <li key={p.id} className={`tx-marmol relative flex flex-col p-7 text-ink shadow-xl ${i === 1 ? "md:-translate-y-3" : ""}`}>
                  {i === 1 && (
                    <span className="absolute right-6 top-6 bg-gold px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-ink">Más elegido</span>
                  )}
                  <h3 className="text-2xl font-medium">{p.name}</h3>
                  <p className="mt-1 text-sm font-light text-ink-soft">{p.description}</p>
                  <p className="mt-5 text-2xl font-medium tabular-nums">
                    {p.priceMonthly == null ? "Precio por confirmar" : <>{formatMoney(p.priceMonthly, p.currency)}<span className="text-sm font-light text-ink-soft"> al mes + IVA</span></>}
                  </p>
                  <ul className="mt-5 space-y-2 text-sm">
                    {p.allowances.slice(0, 3).map((a) => (
                      <li key={a.id} className="flex gap-2">
                        <span className="text-brand" aria-hidden="true">✓</span>
                        {a.quantity == null ? "Sin límite" : a.quantity} · {a.name}{a.period === "año" ? " al año" : " al mes"}
                      </li>
                    ))}
                  </ul>
                  {p.restrictions.length > 0 && <p className="mt-3 text-xs text-ink-soft">Aplican restricciones.</p>}
                  <div className="mt-auto pt-7">
                    <Link href={`/planes/${p.slug}`} className={`block text-center ${cta}`}>Ver el plan</Link>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-sm font-light text-white/80">
              ¿Tu empresa necesita algo distinto?{" "}
              <Link href="/contacto?tema=plan" className="font-medium text-white underline">Pide tu plan hecho a la medida</Link>
            </p>
          </div>
        </section>
      )}

      <section className="mx-auto w-full max-w-6xl px-5 py-20">
        <h2 className="text-4xl font-light tracking-tight">Cómo funciona</h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n}>
              <span className="text-5xl font-light text-gold">{s.n}</span>
              <h3 className="mt-3 text-lg font-medium">{s.t}</h3>
              <p className="mt-1 text-sm font-light leading-relaxed text-ink-soft">{s.d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
