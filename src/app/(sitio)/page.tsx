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

const steps = [
  { n: "1", t: "Cuéntanos qué necesitas", d: "Elige tu situación o busca el servicio. Cada uno explica qué incluye y cuánto tarda." },
  { n: "2", t: "Recibe tu cotización", d: "Con cada costo separado: honorarios, tasas e impuestos. Sin sorpresas." },
  { n: "3", t: "Un abogado lo lleva", d: "Revisamos tu caso, te confirmamos y das seguimiento desde un solo lugar." },
];

export default async function Home() {
  const [catalog, needs, planList] = await Promise.all([getCatalog(), getNeeds(), plans()]);
  return (
    <>
      <section className="border-b border-line bg-gradient-to-b from-brand-soft/60 to-white">
        <div className="mx-auto max-w-6xl px-5 pb-16 pt-16 sm:pt-24">
          <p className="mb-4 inline-flex rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-ink-soft">
            Servicios legales para empresas en Guatemala
          </p>
          <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
            La solución de tus asuntos legales, <span className="text-brand">en un mismo lugar.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft">
            Cotiza en minutos, sabe exactamente qué pagas y a quién, y da seguimiento a tu trámite desde un solo lugar.
            Abogados reales revisan cada solicitud.
          </p>
          <TrustNote className="mt-5" />
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#necesito" className="rounded-xl bg-ink px-5 py-3 font-medium text-white hover:bg-black">
              ¿Qué necesitas?
            </a>
            <Link href="/servicios" className="rounded-xl border border-line bg-white px-5 py-3 font-medium hover:border-ink/30">
              Ver todos los servicios
            </Link>
          </div>
        </div>
      </section>

      <section id="necesito" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-14">
        <h2 className="text-2xl font-semibold tracking-tight">¿Qué necesitas?</h2>
        <p className="mt-1 text-ink-soft">Elige tu situación y te mostramos los servicios que aplican.</p>
        <div className="mt-6">
          <NeedGrid needs={needs} />
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-2xl font-semibold tracking-tight">Servicios por área</h2>
            <Link href="/servicios" className="text-sm font-medium text-brand">Todos los servicios →</Link>
          </div>
          <div className="mt-6">
            <RubroGrid rubros={catalog} />
          </div>
        </div>
      </section>

      {planList.length > 0 && (
        <section className="bg-ink text-white">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold">Planes mensuales</p>
            <h2 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight">Tu departamento legal, por una cuota fija al mes.</h2>
            <p className="mt-3 max-w-2xl text-white/70">Cada plan trae créditos por tipo de servicio. Pides desde tu portal y un abogado lo lleva.</p>
            <ul className="mt-8 grid gap-4 md:grid-cols-3">
              {planList.slice(0, 3).map((p) => (
                <li key={p.id} className="flex flex-col rounded-2xl border border-white/15 p-6">
                  <h3 className="text-lg font-semibold">{p.name}</h3>
                  <p className="mt-1 text-sm text-white/70">{p.description}</p>
                  <p className="mt-4 text-xl font-semibold tabular-nums">
                    {p.priceMonthly == null ? "Precio por confirmar" : <>{formatMoney(p.priceMonthly, p.currency)}<span className="text-sm font-normal text-white/70"> al mes + IVA</span></>}
                  </p>
                  <ul className="mt-4 space-y-1.5 text-sm text-white/85">
                    {p.allowances.slice(0, 3).map((a) => (
                      <li key={a.id}>{a.quantity == null ? "Sin límite" : a.quantity} · {a.name}{a.period === "año" ? " al año" : " al mes"}</li>
                    ))}
                  </ul>
                  {p.restrictions.length > 0 && <p className="mt-3 text-xs text-white/60">Aplican restricciones.</p>}
                  <div className="mt-auto pt-6">
                    <Link href={`/planes/${p.slug}`} className="block rounded-xl bg-white px-5 py-3 text-center font-medium text-ink hover:bg-white/90">
                      Ver el plan
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-white/75">
              ¿Tu empresa necesita algo distinto?{" "}
              <Link href="/contacto?tema=plan" className="font-medium text-white underline">Pide tu plan hecho a la medida</Link>
            </p>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-5 py-14">
        <h2 className="text-2xl font-semibold tracking-tight">Cómo funciona</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="rounded-2xl border border-line p-6">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-soft text-sm font-semibold text-brand">{s.n}</span>
              <h3 className="mt-4 font-semibold">{s.t}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">{s.d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
