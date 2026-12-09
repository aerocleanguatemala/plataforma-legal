import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AccountLink } from "@/components/account-link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Nueva Firma · Servicios legales en línea", template: "%s · Nueva Firma" },
  description:
    "Cotiza y solicita servicios legales para tu empresa en Guatemala. Precios claros, abogados reales.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-GT" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <header className="sticky top-0 z-20 border-b border-line bg-white/85 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
            <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink text-sm text-white">NF</span>
              Nueva Firma
            </Link>
            <nav className="flex items-center gap-1 text-sm">
              <Link href="/servicios" className="rounded-lg px-3 py-2 text-ink-soft hover:bg-paper hover:text-ink">
                Servicios
              </Link>
              <Link href="/planes" className="hidden rounded-lg px-3 py-2 text-ink-soft hover:bg-paper hover:text-ink sm:block">
                Planes
              </Link>
              <Link
                href="/necesito/tengo-un-conflicto"
                className="hidden rounded-lg px-3 py-2 text-ink-soft hover:bg-paper hover:text-ink sm:block"
              >
                Tengo una disputa
              </Link>
              <Suspense fallback={<span className="w-[72px]" />}>
                <AccountLink />
              </Suspense>
              <Link href="/servicios" className="ml-2 rounded-lg bg-ink px-4 py-2 font-medium text-white hover:bg-black">
                Cotizar
              </Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line bg-paper">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm text-ink-soft sm:flex-row sm:justify-between">
            <p>© Nueva Firma. Guatemala.</p>
            <p>Los precios mostrados son indicativos. Un abogado revisa cada solicitud antes de iniciar.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
