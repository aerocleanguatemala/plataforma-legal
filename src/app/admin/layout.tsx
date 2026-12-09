import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/app/cuenta/actions";
import { getStaff, ROLE_LABELS } from "@/lib/staff";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div>
      <div className="border-b border-line bg-ink text-white">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-1 px-5 py-2 text-sm">
          <span className="mr-3 font-semibold">Panel de la firma</span>
          <Link href="/admin" className="rounded-lg px-3 py-1.5 hover:bg-white/10">Solicitudes</Link>
          <Link href="/admin/clientes" className="rounded-lg px-3 py-1.5 hover:bg-white/10">Clientes</Link>
          <Link href="/admin/agenda" className="rounded-lg px-3 py-1.5 hover:bg-white/10">Agenda</Link>
          <Link href="/admin/suscripciones" className="rounded-lg px-3 py-1.5 hover:bg-white/10">Suscripciones</Link>
          <Suspense>
            <StaffNav />
          </Suspense>
        </nav>
      </div>
      {children}
    </div>
  );
}

async function StaffNav() {
  const staff = await getStaff();
  if (!staff) return null;
  return (
    <>
      {staff.role === "admin" && (
        <>
          <Link href="/admin/metricas" className="rounded-lg px-3 py-1.5 hover:bg-white/10">Métricas</Link>
          <Link href="/admin/servicios" className="rounded-lg px-3 py-1.5 hover:bg-white/10">Servicios y precios</Link>
          <Link href="/admin/plantillas" className="rounded-lg px-3 py-1.5 hover:bg-white/10">Plantillas</Link>
          <Link href="/admin/equipo" className="rounded-lg px-3 py-1.5 hover:bg-white/10">Equipo</Link>
          <Link href="/admin/correos" className="rounded-lg px-3 py-1.5 hover:bg-white/10">Correos</Link>
        </>
      )}
      <span className="ml-auto text-white/70">{staff.name} · {ROLE_LABELS[staff.role]}</span>
      <form action={signOut}>
        <button className="rounded-lg px-3 py-1.5 hover:bg-white/10">Salir</button>
      </form>
    </>
  );
}
