import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { getCatalog, getNeeds } from "@/lib/catalog";
import { getPublicPlans } from "@/lib/subscriptions/data";
import { formatMoney } from "@/lib/quote/engine";

/** Datos del inicio: los mismos que usa la página real. */
export async function homeData() {
  "use cache";
  cacheLife("hours");
  cacheTag("planes");
  const [catalog, needs, plans] = await Promise.all([getCatalog(), getNeeds(), getPublicPlans()]);
  return { catalog, needs, plans };
}

export const TAGLINE = "De la A a la Z, todo lo legal de tu empresa.";

/** Mensaje de marca definido por Pablo (13 dic): todo bajo un mismo sitio, evitar el dolor de buscar abogado. */
export const HEAD_1 = "Todos tus asuntos legales,";
export const HEAD_2 = "bajo un mismo arco.";
export const SUB =
  "Precio claro desde el inicio, un abogado a cargo y el avance de tu caso en tu portal, de primera mano. Te respondemos en menos de 24 horas.";
/** El dolor que evitamos. */
export const DOLORES = ["Sin andar buscando abogado", "Sin negociaciones absurdas", "Sin perder tiempo cotizando"];

/** Servicios reales del catálogo ordenados de la A a la Z (la Z queda abierta a propósito). */
export const ABECEDARIO: [string, string][] = [
  ["A", "Arrendamiento comercial"],
  ["C", "Constitución de sociedad"],
  ["D", "Due diligence"],
  ["F", "Franquicias"],
  ["L", "Litigio laboral"],
  ["M", "Registro de marca"],
  ["P", "Pagarés y préstamos"],
  ["S", "Defensa ante la SAT"],
  ["T", "Testamento"],
];

/**
 * Isotipo propuesto: un arco que, con su travesaño, también es una "A".
 * El arco une dos extremos (de la A a la Z) y cubre lo que queda debajo.
 */
export function ArcoMark({ className = "h-8 w-8", stroke = 2.6 }: { className?: string; stroke?: number }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" aria-hidden="true">
      <path d="M6 28V15a10 10 0 0 1 20 0v13" />
      <path d="M6 20h20" />
    </svg>
  );
}

export function Wordmark({ className = "", markClass = "h-7 w-7" }: { className?: string; markClass?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 ${className}`}>
      <ArcoMark className={markClass} />
      <span className="font-display text-xl font-semibold tracking-[0.18em]">ARCO</span>
    </Link>
  );
}

const nav = [
  { href: "/servicios", label: "Servicios" },
  { href: "/planes", label: "Planes" },
  { href: "/areas/resolucion-de-conflictos", label: "Resolver un conflicto", wide: true },
  { href: "/contacto", label: "Contacto" },
];

export function PropHeader({ tone, cta }: { tone: "dark" | "light"; cta: string }) {
  const dark = tone === "dark";
  return (
    <header className={dark ? "absolute inset-x-0 top-0 z-20 text-white" : "sticky top-0 z-20 border-b border-line bg-white/85 backdrop-blur"}>
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-2 px-5">
        <Wordmark />
        <nav className="flex items-center gap-1 text-sm" aria-label="Principal">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`${n.wide ? "hidden md:block" : "hidden sm:block"} rounded-lg px-3 py-2 ${dark ? "text-white/75 hover:text-white" : "text-ink-soft hover:text-ink"}`}
            >
              {n.label}
            </Link>
          ))}
          <Link href="/ingresar" className={`rounded-lg px-3 py-2 ${dark ? "text-white/75 hover:text-white" : "text-ink-soft hover:text-ink"}`}>
            Ingresar
          </Link>
          <Link href="/servicios" className={`ml-1 hidden rounded-full px-4 py-2 font-medium sm:block ${cta}`}>
            Cotizar
          </Link>
        </nav>
      </div>
    </header>
  );
}

type Plan = Awaited<ReturnType<typeof getPublicPlans>>[number];

export function PlanCards({ plans, card, button, muted }: { plans: Plan[]; card: string; button: string; muted: string }) {
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {plans.slice(0, 3).map((p, i) => (
        <li key={p.id} className={`relative flex flex-col p-7 ${card} ${i === 1 ? "md:-translate-y-3" : ""}`}>
          {i === 1 && <span className="absolute right-6 top-6 rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white">Más elegido</span>}
          <h3 className="font-display text-2xl font-semibold">{p.name}</h3>
          <p className={`mt-1 text-sm ${muted}`}>{p.description}</p>
          <p className="mt-5 text-2xl font-semibold tabular-nums">
            {p.priceMonthly == null ? "Precio por confirmar" : <>{formatMoney(p.priceMonthly, p.currency)}<span className={`text-sm font-normal ${muted}`}> al mes + IVA</span></>}
          </p>
          <ul className="mt-5 space-y-2 text-sm">
            {p.allowances.slice(0, 3).map((a) => (
              <li key={a.id} className="flex gap-2"><span className="text-brand">✓</span>{a.quantity == null ? "Sin límite" : a.quantity} · {a.name}{a.period === "año" ? " al año" : " al mes"}</li>
            ))}
          </ul>
          <div className="mt-auto pt-7">
            <Link href={`/planes/${p.slug}`} className={`block rounded-full px-5 py-3 text-center font-medium ${button}`}>Ver el plan</Link>
          </div>
        </li>
      ))}
    </ul>
  );
}

export const STEPS = [
  { n: "01", t: "Cuéntanos qué necesitas", d: "Elige tu situación o busca el servicio. Cada uno explica qué incluye y cuánto tarda." },
  { n: "02", t: "Recibe tu cotización", d: "Con cada costo separado: honorarios, tasas e impuestos. Sin sorpresas." },
  { n: "03", t: "Un abogado lo lleva", d: "Revisamos tu caso, te confirmamos y das seguimiento desde un solo lugar." },
];

export function Footer({ className = "" }: { className?: string }) {
  return (
    <footer className={className}>
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 text-sm sm:grid-cols-[1fr_auto]">
        <div>
          <Wordmark />
          <p className="mt-3 max-w-md opacity-75">{TAGLINE} Los precios mostrados son indicativos: un abogado revisa cada solicitud antes de iniciar.</p>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 opacity-80" aria-label="Pie de página">
          <Link href="/servicios">Servicios</Link>
          <Link href="/planes">Planes</Link>
          <Link href="/terminos">Términos</Link>
          <Link href="/privacidad">Privacidad</Link>
          <Link href="/contacto">Contacto</Link>
        </nav>
      </div>
    </footer>
  );
}
