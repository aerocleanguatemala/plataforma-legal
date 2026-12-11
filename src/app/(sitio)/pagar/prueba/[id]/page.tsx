import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { eq } from "drizzle-orm";
import { db, payments } from "@/db";
import { formatMoney } from "@/lib/quote/engine";
import { providerName } from "@/lib/payments";
import { SimulatedCardForm } from "./card-form";

export const metadata: Metadata = { title: "Pago de prueba", robots: { index: false } };

export default function Page(props: PageProps<"/pagar/prueba/[id]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-md px-5 py-16 text-ink-soft">Cargando…</div>}>
      <Sim {...props} />
    </Suspense>
  );
}

/** Imita la pantalla de la pasarela para probar el flujo completo sin cobrar. Solo existe en modo de prueba. */
async function Sim({ params }: PageProps<"/pagar/prueba/[id]">) {
  const { id } = await params;
  if (providerName() !== "prueba" || !/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [p] = await db.select().from(payments).where(eq(payments.id, id)).limit(1);
  if (!p || p.provider !== "prueba") notFound();
  return (
    <div className="mx-auto max-w-md px-5 py-12">
      <p className="rounded-xl bg-amber-50 p-3 text-center text-sm font-medium text-amber-900 ring-1 ring-amber-200">
        Pasarela de prueba: no se cobra nada. Aquí irá la pantalla segura de la pasarela que elijas.
      </p>
      <div className="mt-6 rounded-2xl border border-line p-6 shadow-sm">
        <p className="text-sm text-ink-soft">{p.description}</p>
        <p className="mt-1 text-3xl font-semibold tabular-nums">{formatMoney(p.amountCents, p.currency)}</p>
        {p.status === "pendiente" ? (
          <SimulatedCardForm paymentId={p.id} />
        ) : (
          <p className="mt-6 text-sm text-ink-soft">Este pago ya no está pendiente ({p.status}).</p>
        )}
      </div>
    </div>
  );
}
