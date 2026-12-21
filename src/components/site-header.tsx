import Link from "next/link";
import { Suspense } from "react";
import { AccountLink } from "@/components/account-link";
import { SearchButton } from "@/components/service-search";
import { BRAND } from "@/lib/brand";
import { ArcoMark } from "@/components/brand-mark";

const item = "whitespace-nowrap rounded-sm px-2 py-2 text-white/75 hover:bg-white/5 hover:text-white sm:px-3";

export function SiteHeader() {
  return (
    <header className="tx-madera sticky top-0 z-20 border-b border-gold/25 text-white">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-1 px-3 sm:gap-2 sm:px-5">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <ArcoMark className="h-7 w-7 text-gold" />
          <span className="font-display text-xl tracking-[0.22em]">{BRAND}</span>
        </Link>
        <nav className="flex items-center gap-0.5 text-sm sm:gap-1" aria-label="Principal">
          <Link href="/servicios" className={item}>Servicios</Link>
          <Link href="/planes" className={item}>Planes</Link>
          <Link href="/areas/resolucion-de-conflictos" className={`${item} hidden md:block`}>Resolver un conflicto</Link>
          <Link href="/contacto" className={`${item} hidden sm:block`}>Contacto</Link>
          <Suspense fallback={<span className="w-[72px]" />}>
            <AccountLink className={item} />
          </Suspense>
          <SearchButton className={item} />
          <Link href="/servicios" className="ml-1 hidden whitespace-nowrap rounded-sm bg-gold px-4 py-2 font-medium text-ink hover:bg-[#dbb977] sm:block">
            Cotizar
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-[#121010] text-white/70">
      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-10 text-sm text-white/65 sm:grid-cols-[1fr_auto]">
        <div>
          <p className="flex items-center gap-2 text-white"><ArcoMark className="h-6 w-6 text-gold" /><span className="font-display text-lg tracking-[0.22em]">{BRAND}</span></p>
          <p className="mt-3 max-w-md">Todo lo legal de tu empresa, en un solo lugar. Los precios mostrados son indicativos: un abogado revisa cada solicitud antes de iniciar.</p>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Pie de página">
          <Link href="/servicios" className="hover:text-gold">Servicios</Link>
          <Link href="/planes" className="hover:text-gold">Planes</Link>
          <Link href="/terminos" className="hover:text-gold">Términos</Link>
          <Link href="/privacidad" className="hover:text-gold">Privacidad</Link>
          <Link href="/contacto" className="hover:text-gold">Contacto</Link>
          <Link href="/portal" className="hover:text-gold">Mi cuenta</Link>
        </nav>
      </div>
    </footer>
  );
}
