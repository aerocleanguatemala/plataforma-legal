import Link from "next/link";
import { Suspense } from "react";
import { AccountLink } from "@/components/account-link";
import { BRAND } from "@/lib/brand";
import { ArcoMark } from "@/components/brand-mark";

const item = "whitespace-nowrap rounded-lg px-3 py-2 text-ink-soft hover:bg-paper hover:text-ink";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-2 px-4 sm:px-5">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <ArcoMark />
          <span className="font-display text-xl font-bold tracking-[0.18em]">{BRAND}</span>
        </Link>
        <nav className="flex items-center gap-0.5 text-sm sm:gap-1" aria-label="Principal">
          <Link href="/servicios" className={item}>Servicios</Link>
          <Link href="/planes" className={item}>Planes</Link>
          <Link href="/areas/resolucion-de-conflictos" className={`${item} hidden md:block`}>Resolver un conflicto</Link>
          <Link href="/contacto" className={`${item} hidden sm:block`}>Contacto</Link>
          <Suspense fallback={<span className="w-[72px]" />}>
            <AccountLink />
          </Suspense>
          <Link href="/servicios" className="ml-1 hidden whitespace-nowrap rounded-full bg-brand px-4 py-2 font-semibold text-white hover:bg-brand-dark sm:block">
            Cotizar
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-10 text-sm text-ink-soft sm:grid-cols-[1fr_auto]">
        <div>
          <p className="flex items-center gap-2 text-ink"><ArcoMark className="h-6 w-6" /><span className="font-display text-lg font-bold tracking-[0.18em]">{BRAND}</span></p>
          <p className="mt-3 max-w-md">De la A a la Z, todo lo legal de tu empresa. Los precios mostrados son indicativos: un abogado revisa cada solicitud antes de iniciar.</p>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Pie de página">
          <Link href="/servicios" className="hover:text-ink">Servicios</Link>
          <Link href="/planes" className="hover:text-ink">Planes</Link>
          <Link href="/terminos" className="hover:text-ink">Términos</Link>
          <Link href="/privacidad" className="hover:text-ink">Privacidad</Link>
          <Link href="/contacto" className="hover:text-ink">Contacto</Link>
          <Link href="/portal" className="hover:text-ink">Mi cuenta</Link>
        </nav>
      </div>
    </footer>
  );
}
