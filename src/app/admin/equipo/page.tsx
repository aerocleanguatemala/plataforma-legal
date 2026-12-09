import type { Metadata } from "next";
import { Suspense } from "react";
import { ActionForm } from "@/components/action-form";
import { getStaffList } from "@/lib/requests/admin-data";
import { ROLE_LABELS, requireStaff, type StaffRole } from "@/lib/staff";
import { setRole } from "./actions";

export const metadata: Metadata = { title: "Panel · Equipo", robots: { index: false } };
const field = "mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-brand";

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-5 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Equipo de la firma</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Quién puede entrar al panel. Los abogados ven y gestionan solicitudes; los administradores además editan servicios, precios y el equipo.
      </p>
      <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
        <Team />
      </Suspense>
    </div>
  );
}

async function Team() {
  const me = await requireStaff("/admin/equipo", { adminOnly: true });
  const list = await getStaffList();
  return (
    <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1fr)_300px]">
      <ul className="divide-y divide-line rounded-2xl border border-line">
        {list.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
            <div>
              <p className="font-medium">{s.name}{s.id === me.id && <span className="text-ink-soft"> (tú)</span>}</p>
              <p className="text-ink-soft">{s.email}</p>
            </div>
            <div className="text-right">
              <p>{ROLE_LABELS[s.role as StaffRole]}</p>
              <p className={`text-xs ${s.twoFactorEnabled ? "text-emerald-700" : "text-amber-700"}`}>
                {s.twoFactorEnabled ? "Verificación en dos pasos activa" : "Falta activar verificación en dos pasos"}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <ActionForm action={setRole} submitLabel="Guardar acceso" className="h-fit rounded-2xl border border-line p-5 text-sm">
        <h2 className="font-semibold">Dar o cambiar acceso</h2>
        <p className="mt-1 text-xs text-ink-soft">La persona primero crea su cuenta en la plataforma con su correo.</p>
        <label className="mt-3 block">
          <span className="text-ink-soft">Correo de la cuenta</span>
          <input name="email" type="email" required className={field} />
        </label>
        <label className="mt-3 block">
          <span className="text-ink-soft">Acceso</span>
          <select name="role" defaultValue="abogado" className={field}>
            <option value="abogado">Abogado</option>
            <option value="admin">Administrador</option>
            <option value="user">Quitar acceso al panel</option>
          </select>
        </label>
      </ActionForm>
    </div>
  );
}
