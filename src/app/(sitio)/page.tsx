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

/** Servicios reales del catálogo, de la A a la Z (la Z queda abierta a propósito). */
const ABECEDARIO: [string, string][] = [
  ["A", "Arrendamiento comercial"],
  ["C", "Constitución de sociedad"],
  ["D", "Due diligence"],
  ["F", "Franquicias"],
  ["L", "Litigio laboral"],
  ["M", "Registro de marca"],
  ["P", "Pagarés y préstamos"],
];

const steps = [
  { n: "01", t: "Cuéntanos qué necesitas", d: "Elige tu situación o busca el servicio. Cada uno explica qué incluye y cuánto tarda." },
  { n: "02", t: "Recibe tu cotización", d: "Con cada costo separado: honorarios, tasas e impuestos. Sin sorpresas." },
  { n: "03", t: "Un abogado lo lleva", d: "Revisamos tu caso, te confirmamos y das seguimiento desde un solo lugar." },
];

export default async function Home() {
  const [catalog, needs, planList] = await Promise.all([getCatalog(), getNeeds(), plans()]);
  return (
    <div className="bg-paper">
      <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pb-20 pt-12 lg:grid-cols-[1.25fr_1fr] lg:pt-20">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-medium shadow-sm">
            <span className="h-2 w-2 rounded-full bg-brand" /> Servicios legales para empresas en Guatemala
          </p>
          <h1 className="mt-6 text-5xl font-extrabold leading-[0.98] tracking-tight sm:text-[4.6rem]">
            Todos tus asuntos legales, <span className="text-brand">bajo un mismo arco.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
            Precio claro desde el inicio, un abogado a cargo y el avance de tu caso en tu portal, de primera mano.
            Te respondemos en menos de 24 horas.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#necesito" className="rounded-full bg-ink px-6 py-3.5 font-semibold text-white hover:bg-black">¿Qué necesitas? →</a>
            <Link href="/servicios" className="rounded-full border-2 border-ink px-6 py-3 font-semibold hover:bg-ink hover:text-white">
              Ver todos los servicios
            </Link>
          </div>
          <ul className="mt-7 flex flex-wrap gap-2 text-sm font-medium">
            {DOLORES.map((d) => (
              <li key={d} className="rounded-full border border-ink/15 bg-white px-3.5 py-1.5">
                <span className="mr-1.5 text-brand" aria-hidden="true">✕</span>{d}
              </li>
            ))}
          </ul>
          <TrustNote className="mt-5" />
        </div>

        {/* El arco: de la A a la Z */}
        <div className="relative mx-auto w-full max-w-md">
          <div className="rounded-t-[999px] rounded-b-3xl bg-brand px-8 pb-8 pt-24 text-white shadow-2xl shadow-brand/30">
            <p className="font-display text-center text-sm font-semibold uppercase tracking-[0.3em] text-white/80">De la A a la Z</p>
            <ul className="mt-6 space-y-2.5">
              {ABECEDARIO.map(([l, s]) => (
                <li key={l} className="flex items-center gap-4 rounded-2xl bg-white/10 px-4 py-2.5">
                  <span className="font-display w-6 text-2xl font-extrabold">{l}</span>
                  <span className="text-[15px] font-medium">{s}</span>
                </li>
              ))}
              <li>
                <Link href="/servicios" className="flex items-center gap-4 rounded-2xl bg-white px-4 py-2.5 text-ink hover:bg-white/90">
                  <span className="font-display w-6 text-2xl font-extrabold text-brand">Z</span>
                  <span className="text-[15px] font-semibold">…y todo lo que venga.</span>
                </Link>
              </li>
            </ul>
          </div>
          <span className="font-display absolute -left-3 -top-3 rotate-[-8deg] rounded-2xl bg-gold px-4 py-2 text-sm font-bold text-ink shadow-lg sm:-left-5">
            Precio claro desde el inicio
          </span>
        </div>
      </section>

      <section id="necesito" className="scroll-mt-20 bg-white">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl">¿Qué necesitas?</h2>
          <p className="mt-2 text-lg text-ink-soft">Elige tu situación y te mostramos los servicios que aplican.</p>
          <div className="mt-10">
            <NeedGrid needs={needs} />
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Servicios por área</h2>
          <Link href="/servicios" className="font-semibold text-brand">Todos los servicios →</Link>
        </div>
        <div className="mt-10">
          <RubroGrid rubros={catalog} />
        </div>
      </section>

      {planList.length > 0 && (
        <section className="mx-3 rounded-[2.5rem] bg-ink text-white sm:mx-6">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <p className="font-display text-sm font-bold uppercase tracking-[0.25em] text-gold">Planes mensuales</p>
            <h2 className="mt-3 max-w-2xl text-4xl font-extrabold tracking-tight sm:text-5xl">Tu departamento legal, por una cuota fija al mes.</h2>
            <p className="mt-4 max-w-2xl text-white/70">Cada plan trae créditos por tipo de servicio. Pides desde tu portal y un abogado lo lleva.</p>
            <ul className="mt-12 grid gap-4 md:grid-cols-3">
              {planList.slice(0, 3).map((p, i) => (
                <li key={p.id} className={`relative flex flex-col rounded-3xl bg-white p-7 text-ink ${i === 1 ? "md:-translate-y-3" : ""}`}>
                  {i === 1 && (
                    <span className="absolute right-6 top-6 rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white">Más elegido</span>
                  )}
                  <h3 className="text-2xl font-bold">{p.name}</h3>
                  <p className="mt-1 text-sm text-ink-soft">{p.description}</p>
                  <p className="mt-5 text-2xl font-semibold tabular-nums">
                    {p.priceMonthly == null ? "Precio por confirmar" : <>{formatMoney(p.priceMonthly, p.currency)}<span className="text-sm font-normal text-ink-soft"> al mes + IVA</span></>}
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
                    <Link href={`/planes/${p.slug}`} className="block rounded-full bg-brand px-5 py-3 text-center font-semibold text-white hover:bg-brand-dark">
                      Ver el plan
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-sm text-white/75">
              ¿Tu empresa necesita algo distinto?{" "}
              <Link href="/contacto?tema=plan" className="font-semibold text-white underline">Pide tu plan hecho a la medida</Link>
            </p>
          </div>
        </section>
      )}

      <section className="mx-auto w-full max-w-6xl px-5 py-20">
        <h2 className="text-4xl font-extrabold tracking-tight">Cómo funciona</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="rounded-3xl bg-white p-7">
              <span className="font-display text-5xl font-extrabold text-brand/25">{s.n}</span>
              <h3 className="mt-3 text-lg font-bold">{s.t}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">{s.d}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
