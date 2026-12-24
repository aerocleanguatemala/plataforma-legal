import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { asc } from "drizzle-orm";
import { db, documentTemplates } from "@/db";
import { requireStaff } from "@/lib/staff";

export const metadata: Metadata = { title: "Panel · Plantillas", robots: { index: false } };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-5 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Plantillas de documentos</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Cartas, contratos y escritos que se llenan con los datos de cada solicitud. El texto legal lo redacta y valida la firma.
          </p>
        </div>
        <Link href="/admin/plantillas/nueva" className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-black">Nueva plantilla</Link>
      </div>
      <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
        <List />
      </Suspense>
    </div>
  );
}

async function List() {
  await requireStaff("/admin/plantillas", { adminOnly: true });
  const rows = await db.select().from(documentTemplates).orderBy(asc(documentTemplates.name));
  if (rows.length === 0) return <p className="mt-8 rounded-2xl border border-dashed border-line p-10 text-center text-ink-soft">Aún no hay plantillas.</p>;
  return (
    <ul className="mt-6 divide-y divide-line rounded-2xl border border-line">
      {rows.map((t) => (
        <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
          <div>
            <Link href={`/admin/plantillas/${t.id}`} className="font-medium text-brand hover:underline">{t.name}</Link>
            <p className="text-ink-soft">{t.description}</p>
          </div>
          <span className={`rounded-full px-2.5 py-0.5 text-xs ring-1 ${t.status === "validada" ? "bg-emerald-50 text-emerald-800 ring-emerald-200" : "bg-amber-50 text-amber-900 ring-amber-200"}`}>
            {t.status === "validada" ? "Validada" : "Borrador"} · v{t.version}
          </span>
        </li>
      ))}
    </ul>
  );
}
