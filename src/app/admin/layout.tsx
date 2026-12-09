import Link from "next/link";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div>
      <div className="border-b border-line bg-ink text-white">
        <nav className="mx-auto flex max-w-6xl items-center gap-1 px-5 py-2 text-sm">
          <span className="mr-3 font-semibold">Panel interno</span>
          <Link href="/admin" className="rounded-lg px-3 py-1.5 hover:bg-white/10">Solicitudes</Link>
          <Link href="/admin/servicios" className="rounded-lg px-3 py-1.5 hover:bg-white/10">Servicios y precios</Link>
        </nav>
      </div>
      {children}
    </div>
  );
}
