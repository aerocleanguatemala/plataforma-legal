import Link from "next/link";
import { Suspense } from "react";
import { AccountLink } from "@/components/account-link";
import { BRAND, BRAND_MARK } from "@/lib/brand";

const item = "whitespace-nowrap rounded-lg px-3 py-2 text-ink-soft hover:bg-paper hover:text-ink";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-5">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-semibold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink text-sm text-white">{BRAND_MARK}</span>
          <span>{BRAND}</span>
        </Link>
        <nav className="flex items-center gap-0.5 text-sm sm:gap-1" aria-label="Principal">
          <Link href="/servicios" className={item}>Servicios</Link>
          <Link href="/planes" className={item}>Planes</Link>
          <Link href="/areas/resolucion-de-conflictos" className={`${item} hidden md:block`}>Resolver un conflicto</Link>
          <Link href="/contacto" className={`${item} hidden sm:block`}>Contacto</Link>
          <Suspense fallback={<span className="w-[72px]" />}>
            <AccountLink />
          </Suspense>
          <Link href="/servicios" className="ml-1 hidden whitespace-nowrap rounded-lg bg-ink px-4 py-2 font-medium text-white hover:bg-black sm:block">
            Cotizar
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-paper">
      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-10 text-sm text-ink-soft sm:grid-cols-[1fr_auto]">
        <div>
          <p className="font-semibold text-ink">{BRAND}</p>
          <p className="mt-1 max-w-md">Servicios legales para empresas en Guatemala. Los precios mostrados son indicativos: un abogado revisa cada solicitud antes de iniciar.</p>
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
