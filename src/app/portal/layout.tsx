import Link from "next/link";
import { signOut } from "@/app/cuenta/actions";

export default function PortalLayout({ children }: LayoutProps<"/portal">) {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/portal" className="text-sm font-medium text-ink-soft hover:text-ink">Mi portal</Link>
        <form action={signOut}>
          <button className="text-sm text-ink-soft hover:text-ink">Cerrar sesión</button>
        </form>
      </div>
      {children}
    </div>
  );
}
