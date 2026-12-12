import Link from "next/link";
import { signOut } from "@/app/(sitio)/cuenta/actions";

export default function PortalLayout({ children }: LayoutProps<"/portal">) {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="flex gap-4 text-sm font-medium text-ink-soft">
          <Link href="/portal" className="hover:text-ink">Mi portal</Link>
          <Link href="/portal/historial" className="hover:text-ink">Mis documentos</Link>
          <Link href="/portal/plan" className="hover:text-ink">Mi plan</Link>
        </nav>
        <form action={signOut}>
          <button className="text-sm text-ink-soft hover:text-ink">Cerrar sesión</button>
        </form>
      </div>
      {children}
    </div>
  );
}
