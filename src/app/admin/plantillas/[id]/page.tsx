import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { eq } from "drizzle-orm";
import { db, documentTemplates } from "@/db";
import { TemplateEditor } from "@/components/template-editor";
import { requireStaff } from "@/lib/staff";
import { AUTO_KEYS } from "@/lib/templates/values";
import { fechaCorta, fechaEnLetras, montoEnLetras } from "@/lib/templates/letras";

export const metadata: Metadata = { title: "Panel · Plantilla", robots: { index: false } };

const SAMPLE = (): Record<string, string> => ({
  cliente_nombre: "Ana López",
  cliente_empresa: "Inversiones Ejemplo, S.A.",
  cliente_nit: "1234567-8",
  cliente_correo: "ana@ejemplo.com",
  cliente_telefono: "+502 5555 5555",
  contraparte: "Comercial Muestra, S.A.",
  descripcion: "Facturas pendientes de pago desde marzo.",
  monto: "Q 25,000.00",
  monto_letras: montoEnLetras(2_500_000),
  referencia: "NF-EJEMPLO1",
  servicio: "Cobro extrajudicial",
  abogado_nombre: "Lic. Abogado de Ejemplo",
  fecha_hoy: fechaCorta(new Date()),
  fecha_hoy_letras: fechaEnLetras(new Date()),
});

export default function Page(props: PageProps<"/admin/plantillas/[id]">) {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-5 py-8">
      <Link href="/admin/plantillas" className="text-sm text-ink-soft hover:text-ink">← Plantillas</Link>
      <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
        <Editor {...props} />
      </Suspense>
    </div>
  );
}

async function Editor({ params }: PageProps<"/admin/plantillas/[id]">) {
  const { id } = await params;
  await requireStaff(`/admin/plantillas/${id}`, { adminOnly: true });
  const isNew = id === "nueva";
  let t = { name: "", description: "", body: "# Título del documento\n\nGuatemala, {{fecha_hoy}}.\n\n", status: "borrador" as const, version: 0 } as {
    name: string; description: string; body: string; status: "borrador" | "validada"; version: number;
  };
  if (!isNew) {
    if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
    const [row] = await db.select().from(documentTemplates).where(eq(documentTemplates.id, id)).limit(1);
    if (!row) notFound();
    t = row;
  }
  return (
    <>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">{isNew ? "Nueva plantilla" : t.name}</h1>
      {!isNew && <p className="mt-1 text-sm text-ink-soft">Versión {t.version} · {t.status === "validada" ? "Validada" : "Borrador"}</p>}
      <TemplateEditor id={id} name={t.name} description={t.description} body={t.body} status={t.status} autoKeys={AUTO_KEYS} sample={SAMPLE()} />
    </>
  );
}
