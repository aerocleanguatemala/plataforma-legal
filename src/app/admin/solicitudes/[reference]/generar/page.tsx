import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { asc, eq } from "drizzle-orm";
import { clients, db, documentTemplates, user } from "@/db";
import { GenerateForm } from "@/components/generate-form";
import { getRequestForStaff } from "@/lib/requests/admin-data";
import { requireStaff } from "@/lib/staff";
import { canSee } from "@/lib/access";
import { keyLabel, templateKeys } from "@/lib/templates/engine";
import { AUTO_KEYS, autoValues } from "@/lib/templates/values";

export const metadata: Metadata = { title: "Panel · Generar documento", robots: { index: false } };

export default function Page(props: PageProps<"/admin/solicitudes/[reference]/generar">) {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-5 py-8">
      <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
        <Generate {...props} />
      </Suspense>
    </div>
  );
}

async function Generate({ params, searchParams }: PageProps<"/admin/solicitudes/[reference]/generar">) {
  const { reference } = await params;
  const staff = await requireStaff(`/admin/solicitudes/${reference}/generar`);
  const data = await getRequestForStaff(reference);
  if (!data || !canSee(staff, data.r.assignedTo)) notFound();
  const { r } = data;
  const sp = await searchParams;
  const templateId = typeof sp.plantilla === "string" && /^[0-9a-f-]{36}$/.test(sp.plantilla) ? sp.plantilla : null;

  const back = (
    <Link href={`/admin/solicitudes/${reference}`} className="text-sm text-ink-soft hover:text-ink">
      ← Solicitud <span className="whitespace-nowrap font-mono">{reference}</span>
    </Link>
  );

  if (!templateId) {
    const list = await db.select().from(documentTemplates).orderBy(asc(documentTemplates.name));
    return (
      <>
        {back}
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Generar documento</h1>
        <p className="mt-1 text-sm text-ink-soft">Elige la plantilla. En el siguiente paso revisas los datos antes de generar.</p>
        {list.length === 0 ? (
          <p className="mt-6 rounded-xl bg-paper p-4 text-sm">
            Aún no hay plantillas. {staff.role === "admin" ? <Link className="text-brand" href="/admin/plantillas/nueva">Crear una →</Link> : "Pide a un administrador que cree una."}
          </p>
        ) : (
          <ul className="mt-6 divide-y divide-line rounded-2xl border border-line">
            {list.map((t) => (
              <li key={t.id}>
                <Link href={`/admin/solicitudes/${reference}/generar?plantilla=${t.id}`} className="flex items-center justify-between gap-4 p-4 hover:bg-paper">
                  <span>
                    <span className="font-medium">{t.name}</span>
                    {t.description && <span className="block text-sm text-ink-soft">{t.description}</span>}
                  </span>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs ring-1 ${t.status === "validada" ? "bg-emerald-50 text-emerald-800 ring-emerald-200" : "bg-amber-50 text-amber-900 ring-amber-200"}`}>
                    {t.status === "validada" ? `Validada · v${t.version}` : `Borrador · v${t.version}`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </>
    );
  }

  const [[t], client, lawyer] = await Promise.all([
    db.select().from(documentTemplates).where(eq(documentTemplates.id, templateId)).limit(1),
    r.clientId ? db.select().from(clients).where(eq(clients.id, r.clientId)).limit(1).then((x) => x[0] ?? null) : Promise.resolve(null),
    r.assignedTo ? db.select({ name: user.name }).from(user).where(eq(user.id, r.assignedTo)).limit(1).then((x) => x[0]?.name ?? null) : Promise.resolve(null),
  ]);
  if (!t) notFound();
  const auto = autoValues({ r, client, serviceName: data.serviceName, lawyerName: lawyer ?? staff.name });
  const fields = templateKeys(t.body).map((k) => ({
    key: k,
    label: AUTO_KEYS[k] ?? keyLabel(k),
    value: auto[k] ?? "",
    auto: k in AUTO_KEYS,
    long: k === "descripcion" || (auto[k] ?? "").length > 80,
  }));

  return (
    <>
      {back}
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">{t.name}</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Versión {t.version} · {t.status === "validada" ? "plantilla validada" : "plantilla en borrador: el documento saldrá marcado como BORRADOR"} ·{" "}
        <Link className="text-brand" href={`/admin/solicitudes/${reference}/generar`}>cambiar plantilla</Link>
      </p>
      <GenerateForm requestId={r.id} templateId={t.id} body={t.body} draft={t.status !== "validada"} fields={fields} />
    </>
  );
}
