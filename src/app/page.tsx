import Link from "next/link";
import { getCatalog, getNeeds } from "@/lib/catalog";
import { NeedGrid } from "@/components/need-grid";

const steps = [
  { n: "1", t: "Cuéntanos qué necesitas", d: "Elige tu situación o busca el servicio. Cada uno explica qué incluye y cuánto tarda." },
  { n: "2", t: "Recibe tu cotización", d: "Con cada costo separado: honorarios, tasas e impuestos. Sin sorpresas." },
  { n: "3", t: "Un abogado lo lleva", d: "Revisamos tu caso, te confirmamos y das seguimiento desde un solo lugar." },
];

export default async function Home() {
  const [catalog, needs] = await Promise.all([getCatalog(), getNeeds()]);
  return (
    <>
      <section className="border-b border-line bg-gradient-to-b from-brand-soft/60 to-white">
        <div className="mx-auto max-w-6xl px-5 pb-16 pt-16 sm:pt-24">
          <p className="mb-4 inline-flex rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-ink-soft">
            Servicios legales para empresas en Guatemala
          </p>
          <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
            Resuelve lo legal de tu empresa, <span className="text-brand">sin vueltas.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft">
            Cotiza en minutos, sabe exactamente qué pagas y a quién, y da seguimiento a tu trámite desde un solo lugar.
            Abogados reales revisan cada solicitud.
          </p>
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
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {catalog.map((c) => (
              <Link
                key={c.id}
                href={`/servicios#${c.slug}`}
                className="flex flex-col rounded-2xl border border-line bg-white p-5 transition hover:border-ink/20 hover:shadow-lg hover:shadow-ink/5"
              >
                <h3 className="font-semibold">{c.name}</h3>
                <p className="mt-1 flex-1 text-sm text-ink-soft">{c.description}</p>
                <p className="mt-4 text-xs font-medium text-ink-soft">{c.count} servicios</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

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
