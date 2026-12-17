import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { eq } from "drizzle-orm";
import { db, serviceRequests, services } from "@/db";
import { formatMoney } from "@/lib/quote/engine";
import { STATUS_LABELS } from "@/lib/requests/status";
import { RequestPaymentBox } from "@/components/request-payment-box";

export const metadata: Metadata = { title: "Solicitud recibida", robots: { index: false } };

export default function Page({ params }: PageProps<"/solicitud/[reference]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-2xl px-5 py-16 text-ink-soft">Cargando…</div>}>
      <Confirmation params={params} />
    </Suspense>
  );
}

async function Confirmation({ params }: { params: PageProps<"/solicitud/[reference]">["params"] }) {
  const { reference } = await params;
  if (!/^NF-[A-Z0-9]{8}$/.test(reference)) notFound();

  // Solo datos no sensibles: esta página es accesible con el código de referencia.
  const [row] = await db
    .select({
      reference: serviceRequests.reference,
      status: serviceRequests.status,
      quote: serviceRequests.quoteSnapshot,
      priceShown: serviceRequests.priceShownToClient,
      serviceName: services.name,
    })
    .from(serviceRequests)
    .innerJoin(services, eq(serviceRequests.serviceId, services.id))
    .where(eq(serviceRequests.reference, reference))
    .limit(1);
  if (!row) notFound();

  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <div className="grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-xl text-emerald-700 ring-1 ring-emerald-200">✓</div>
      <h1 className="mt-6 text-3xl font-semibold tracking-tight">Recibimos tu solicitud</h1>
      <p className="mt-3 text-ink-soft">
        Un abogado revisará tu información y te contactará por correo o WhatsApp. No se ha realizado ningún cobro todavía.
      </p>

      <dl className="mt-8 divide-y divide-line rounded-2xl border border-line">
        <Row k="Código de seguimiento" v={<span className="whitespace-nowrap font-mono font-semibold">{row.reference}</span>} />
        <Row k="Servicio" v={row.serviceName} />
        <Row k="Estado" v={STATUS_LABELS[row.status]} />
        <Row
          k="Precio indicativo"
          v={
            !row.priceShown
              ? "Por confirmar"
              : row.quote.status === "priced"
                ? formatMoney(row.quote.total, row.quote.currency)
                : "Cotización personalizada"
          }
        />
      </dl>
      <RequestPaymentBox reference={row.reference} />

      <h2 className="mt-10 font-semibold">Qué sigue</h2>
      <ol className="mt-3 space-y-3 text-sm text-ink-soft">
        <li><b className="text-ink">1.</b> Verificamos tu información y que no exista conflicto de interés.</li>
        <li><b className="text-ink">2.</b> Te confirmamos el precio final o te enviamos una propuesta.</li>
        <li><b className="text-ink">3.</b> Pagas con tarjeta desde el enlace que te enviamos e iniciamos el trabajo.</li>
      </ol>

      <div className="mt-10 rounded-2xl bg-paper p-5 text-sm">
        <p className="font-medium">Guarda tu código de seguimiento</p>
        <p className="mt-1 text-ink-soft">
          Para tus próximos trámites, <Link href="/registro" className="font-medium text-brand">crea una cuenta</Link> y podrás ver el estado y compartir documentos de forma segura desde tu portal.
        </p>
      </div>
      <Link href="/servicios" className="mt-8 inline-block text-sm font-medium text-brand">← Volver a servicios</Link>
    </div>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 px-5 py-4 text-sm">
      <dt className="text-ink-soft">{k}</dt>
      <dd className="text-right">{v}</dd>
    </div>
  );
}
