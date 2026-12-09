import Link from "next/link";
import { getCatalog } from "@/lib/catalog";

const steps = [
  { n: "1", t: "Elige tu servicio", d: "Explora servicios con alcance, plazos y entregables claros." },
  { n: "2", t: "Responde unas preguntas", d: "Ves el precio indicativo al instante, con cada costo separado." },
  { n: "3", t: "Un abogado lo revisa", d: "Confirmamos tu solicitud y te acompañamos hasta terminar." },
];

export default async function Home() {
  const catalog = await getCatalog();
  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-gradient-to-b from-brand-soft/60 to-white">
        <div className="mx-auto max-w-6xl px-5 pb-20 pt-16 sm:pt-24">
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
            <Link href="/servicios" className="rounded-xl bg-ink px-5 py-3 font-medium text-white hover:bg-black">
              Ver servicios y precios
            </Link>
            <Link
              href="/servicios/evaluacion-caso"
              className="rounded-xl border border-line bg-white px-5 py-3 font-medium hover:border-ink/30"
            >
              Tengo una disputa
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-2xl font-semibold tracking-tight">Cómo funciona</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="rounded-2xl border border-line p-6">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-soft text-sm font-semibold text-brand">
                {s.n}
              </span>
              <h3 className="mt-4 font-semibold">{s.t}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <div className="flex items-end justify-between">
            <h2 className="text-2xl font-semibold tracking-tight">¿Qué necesitas?</h2>
            <Link href="/servicios" className="text-sm font-medium text-brand">
              Todos los servicios →
            </Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {catalog.map((c) => (
              <Link
                key={c.id}
                href={`/servicios#${c.slug}`}
                className="rounded-2xl border border-line bg-white p-6 transition hover:border-ink/20 hover:shadow-lg hover:shadow-ink/5"
              >
                <h3 className="font-semibold">{c.name}</h3>
                <p className="mt-1 text-sm text-ink-soft">{c.description}</p>
                <p className="mt-4 text-xs font-medium text-ink-soft">{c.services.length} servicios</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
