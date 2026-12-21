import { BRAND } from "@/lib/brand";
import { BrandMark } from "@/components/brand-mark";
import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/app/(sitio)/cuenta/actions";
import { getStaff, ROLE_LABELS } from "@/lib/staff";

const link = "shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-white/85 hover:bg-white/10 hover:text-white";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <header className="tx-madera sticky top-0 z-20 border-b border-gold/25 text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5 sm:px-5">
          <Link href="/admin" className="flex shrink-0 items-center gap-2 font-semibold">
            <BrandMark className="h-6 w-6 text-gold" />
            <span><span className="font-display tracking-[0.06em]">{BRAND}</span> <span className="font-normal text-white/60">Panel</span></span>
          </Link>
          <nav aria-label="Panel" className="-mx-1 flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto text-sm [scrollbar-width:none]">
            <Link href="/admin" className={link}>Solicitudes</Link>
            <Link href="/admin/agenda" className={link}>Agenda</Link>
            <Suspense>
              <AdminLinks />
            </Suspense>
          </nav>
          <Suspense>
            <UserMenu />
          </Suspense>
        </div>
      </header>
      <main className="flex-1 bg-[#f7f3ec] pb-16">{children}</main>
    </>
  );
}

async function AdminLinks() {
  const staff = await getStaff();
  if (staff?.role !== "admin") return null;
  return (
    <>
      <Link href="/admin/clientes" className={link}>Clientes</Link>
      <Link href="/admin/suscripciones" className={link}>Suscripciones</Link>
      <Link href="/admin/metricas" className={link}>Métricas</Link>
      <Link href="/admin/pagos" className={link}>Pagos</Link>
      <span className="mx-1 h-5 w-px shrink-0 bg-white/20" aria-hidden />
      <Link href="/admin/servicios" className={link}>Servicios y precios</Link>
      <Link href="/admin/planes" className={link}>Planes</Link>
      <Link href="/admin/plantillas" className={link}>Plantillas</Link>
      <Link href="/admin/equipo" className={link}>Equipo</Link>
      <Link href="/admin/correos" className={link}>Correos</Link>
      <Link href="/admin/mensajes" className={link}>Mensajes</Link>
    </>
  );
}

async function UserMenu() {
  const staff = await getStaff();
  if (!staff) return null;
  return (
    <details className="relative shrink-0">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-white/10" aria-label="Mi cuenta">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-white/15 text-xs font-semibold">
          {staff.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
        </span>
      </summary>
      <div className="absolute right-0 mt-2 w-60 rounded-xl bg-white p-2 text-sm text-ink shadow-xl ring-1 ring-line">
        <p className="px-3 py-2">
          <span className="block font-medium">{staff.name}</span>
          <span className="text-xs text-ink-soft">{ROLE_LABELS[staff.role]} · {staff.email}</span>
        </p>
        <Link href="/admin/agenda?ver=mias" className="block rounded-lg px-3 py-2 hover:bg-paper">Mi agenda</Link>
        <Link href="/admin?ver=mias" className="block rounded-lg px-3 py-2 hover:bg-paper">Mis solicitudes</Link>
        <Link href="/cuenta/seguridad" className="block rounded-lg px-3 py-2 hover:bg-paper">Seguridad de la cuenta</Link>
        <Link href="/" className="block rounded-lg px-3 py-2 hover:bg-paper">Ver el sitio público</Link>
        <form action={signOut}>
          <button className="w-full rounded-lg px-3 py-2 text-left text-red-700 hover:bg-red-50">Salir</button>
        </form>
      </div>
    </details>
  );
}
