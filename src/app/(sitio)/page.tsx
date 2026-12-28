import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { Logo } from "@/components/logo";
import { groupSlug } from "@/components/area-parts";
import { Foto } from "@/components/foto";
import { NeedGrid } from "@/components/need-grid";
import { PlanCards } from "@/components/plan-cards";
import { ScrollScenes } from "@/components/scroll-scenes";
import { ServiceSearch } from "@/components/service-search";
import { TrustNote } from "@/components/trust-note";
import { CAPITULOS, fotoDe } from "@/db/data/portada";
import { getCatalog, getNeeds } from "@/lib/catalog";
import { getPublicPlans } from "@/lib/subscriptions/data";

async function plans() {
  "use cache";
  cacheLife("hours");
  cacheTag("planes");
  return getPublicPlans();
}

const steps = [
  { t: "Cuéntanos qué necesitas", d: "Elige tu situación o busca el servicio. Cada uno explica qué incluye y cuánto tarda." },
  { t: "Recibe tu cotización", d: "Con cada costo separado: honorarios, tasas e impuestos. Sin sorpresas." },
  { t: "Nos encargamos de todo", d: "Te asignamos un abogado que lleva tu caso de principio a fin, y tú das seguimiento desde un solo lugar." },
];

const titulo = "font-light text-balance text-4xl leading-[1.1] sm:text-6xl";
const enlace = "inline-block py-2 text-lg font-medium text-[#f0c67c] hover:underline";

export default async function Home() {
  const [catalog, needs, planList] = await Promise.all([getCatalog(), getNeeds(), plans()]);
  const total = catalog.reduce((n, c) => n + c.count, 0);
  const capitulos = CAPITULOS.flatMap((c) => {
    const area = catalog.find((a) => a.slug === c.area);
    const tema = area?.areas.find((g) => g.slug === c.tema);
    if (!area || (c.tema && !tema)) return [];
    const todos = tema ? tema.services : area.areas.flatMap((g) => g.services);
    return [{
      ...c,
      href: tema ? `/areas/${area.slug}/${groupSlug(area.slug, tema.slug)}` : `/areas/${area.slug}`,
      count: todos.length,
      servicios: c.destacados.map((s) => todos.find((x) => x.slug === s)).filter((s) => !!s),
    }];
  });
  const resto = catalog.filter((c) => !CAPITULOS.some((x) => x.area === c.slug));

  return (
    <div className="bg-black">
      <ScrollScenes />
      {/* Portada: solo el nombre y "Servicios legales" (Pablo, 21 y 27 dic), sobre la Ciudad de Guatemala. */}
      <section className="escena escena-portada" data-escena="portada">
        <div>
          <div className="escena-foto"><Foto name="portada" alt="La Ciudad de Guatemala y sus volcanes al atardecer" priority /></div>
          <div className="escena-texto">
            <h1 className="logo-portada"><Logo className="" /></h1>
            <p>Servicios legales</p>
          </div>
        </div>
      </section>

      <section className="sobre-negro px-5 py-28 text-center text-white sm:py-44">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-light text-balance text-5xl leading-[1.08] sm:text-7xl">
            Todos tus requisitos legales, <span className="text-gold">en un mismo sitio.</span>
          </h2>
          <p className="mx-auto mt-7 max-w-2xl text-balance text-lg leading-relaxed text-white/70 sm:text-xl">
            Precios claros{"\u00a0"}· Atención personalizada{"\u00a0"}· Avances desde tu portal{"\u00a0"}· Te respondemos en menos de 24 horas.
          </p>
          <ServiceSearch className="relative z-10 mx-auto mt-10 max-w-2xl" />
          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
            <a href="#necesito" className="rounded-full bg-gold px-8 py-3.5 text-lg font-medium text-ink hover:brightness-110">Empezar</a>
            <Link href="/servicios" className={enlace}>Ver servicios ›</Link>
          </div>
        </div>
      </section>

      {/* Un área por pantalla, con sus servicios más pedidos. La lista completa y descrita está en cada área. */}
      {capitulos.map((c) => (
        <section key={c.foto} id={c.foto} className={`escena ${c.foto === "litigio" ? "escena-litigio" : ""}`}>
          <div>
            <div className="escena-foto"><Foto name={c.foto} alt={c.alt} /></div>
            <div className="escena-texto">
              <div>
                <h2>{c.titulo}</h2>
                <p className="mt-3 max-w-[29em] text-pretty text-base leading-relaxed text-white/90 sm:text-xl">{c.texto}</p>
              </div>
              <div>
                <ul className="border-t border-white/25">
                  {c.servicios.map((s) => (
                    <li key={s.slug}>
                      <Link href={`/servicios/${s.slug}`} className="flex items-baseline justify-between gap-4 border-b border-white/25 py-2.5 leading-snug hover:text-gold sm:py-3 sm:text-lg">
                        {s.name} <span aria-hidden="true">›</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href={c.href} className={`mt-2 ${enlace}`}>Ver los {c.count} servicios ›</Link>
              </div>
            </div>
          </div>
        </section>
      ))}

      <section className="px-5 py-24 text-white sm:py-36">
        <div className="mx-auto max-w-6xl">
          <h2 className={titulo}>Todos los servicios</h2>
          <ul className="mt-12 grid gap-5 lg:grid-cols-3">
            {resto.map((c) => (
              <li key={c.id}>
                <Link href={`/areas/${c.slug}`} className="group relative isolate flex min-h-[380px] flex-col justify-end overflow-hidden rounded-[28px] p-7 sm:min-h-[460px]">
                  <Foto name={fotoDe(c.slug)} vertical={false} className="-z-10 transition duration-700 group-hover:scale-105" />
                  <span className="absolute inset-0 -z-10 bg-linear-to-t from-black via-black/60 to-black/5" />
                  <h3 className="titulo-marca text-2xl">{c.name}</h3>
                  <p className="mt-3 leading-relaxed text-white/85">{c.description}</p>
                  <span className="mt-4 font-medium text-[#f0c67c]">Ver los {c.count} servicios ›</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-10 text-center">
            <Link href="/servicios" className={enlace}>Ver los {total} servicios por área ›</Link>
          </p>
        </div>
      </section>

      <section id="necesito" className="scroll-mt-14 bg-paper px-5 py-24 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <h2 className={titulo}>¿Qué necesitas?</h2>
          <p className="mt-4 text-lg text-ink-soft">Elige tu situación y te mostramos los servicios que aplican.</p>
          <TrustNote className="mt-5" />
          <div className="mt-12"><NeedGrid needs={needs} /></div>
        </div>
      </section>

      <section className="bg-white px-5 py-24 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <h2 className={titulo}>Cómo funciona</h2>
          <ol className="mt-14 grid gap-10 sm:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.t} className="border-t border-ink/25 pt-5">
                <span className="text-5xl font-light text-brand" aria-hidden="true">{i + 1}</span>
                <h3 className="mt-4 text-2xl">{s.t}</h3>
                <p className="mt-2 text-lg leading-relaxed text-ink-soft">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {planList.length > 0 && (
        <section id="planes" className="relative isolate overflow-hidden px-5 py-24 text-white sm:py-36">
          <Foto name="portada" className="-z-10 opacity-45" />
          <div className="absolute inset-0 -z-10 bg-linear-to-b from-black via-black/40 to-black" />
          <div className="mx-auto max-w-6xl">
            <h2 className={`mx-auto max-w-4xl text-center ${titulo}`}>Tu departamento legal, por una cuota fija al mes.</h2>
            <p className="mx-auto mt-5 max-w-2xl text-center text-lg leading-relaxed text-white/80">Cada plan trae créditos por tipo de servicio. Pides desde tu portal, te asignamos un abogado y nos encargamos de todo.</p>
            <div className="mt-14 lg:mt-20"><PlanCards plans={planList.slice(0, 3)} /></div>
            <p className="mt-14 text-center text-lg text-white/80">
              <Link href="/planes" className="font-medium text-gold hover:underline">Comparar los planes ›</Link>
              <span className="mt-3 block">
                ¿Tu empresa necesita algo distinto?{" "}
                <Link href="/contacto?tema=plan" className="font-medium text-gold underline underline-offset-4">Pide tu plan hecho a la medida</Link>
              </span>
            </p>
          </div>
        </section>
      )}

      {/* Cierre: solo el botón de contacto, sin frase (Pablo, 21 dic). */}
      <section className="px-5 py-28 text-center">
        <Link href="/contacto" className="inline-block rounded-full bg-gold px-10 py-4 text-xl font-medium text-ink hover:brightness-110">Contáctanos</Link>
      </section>
    </div>
  );
}
