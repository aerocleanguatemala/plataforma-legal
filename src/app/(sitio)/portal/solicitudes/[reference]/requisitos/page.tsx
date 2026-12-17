import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { and, eq } from "drizzle-orm";
import { db, requestIntakes, serviceRequests, services } from "@/db";
import { requireUser } from "@/lib/session";
import { formForService, prefillFor } from "@/lib/intake/forms";
import { IntakeWizard } from "@/components/intake-wizard";
import { paymentInfoForRequest } from "@/lib/payments";
import { deliverablesFor } from "@/lib/intake/entregables";

export const metadata: Metadata = { title: "Requisitos", robots: { index: false } };

export default function Page(props: PageProps<"/portal/solicitudes/[reference]/requisitos">) {
  return (
    <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
      <Requisitos {...props} />
    </Suspense>
  );
}

async function Requisitos({ params }: PageProps<"/portal/solicitudes/[reference]/requisitos">) {
  const { reference } = await params;
  const user = await requireUser(`/portal/solicitudes/${reference}/requisitos`);
  const [row] = await db
    .select({ id: serviceRequests.id, slug: services.slug, serviceName: services.name, deliverables: services.deliverables })
    .from(serviceRequests)
    .innerJoin(services, eq(serviceRequests.serviceId, services.id))
    .where(and(eq(serviceRequests.reference, reference), eq(serviceRequests.userId, user.id)))
    .limit(1);
  if (!row) notFound();
  const form = formForService(row.slug);
  if (!form) notFound();
  const [intake] = await db.select().from(requestIntakes).where(eq(requestIntakes.requestId, row.id)).limit(1);
  const pay = await paymentInfoForRequest(reference);
  const entregables = deliverablesFor(row.slug, row.deliverables);

  return (
    <div className="mx-auto max-w-3xl">
      <Link href={`/portal/solicitudes/${reference}`} className="mt-4 inline-block text-sm text-brand hover:underline">
        ← Volver a la solicitud
      </Link>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">{form.title}</h1>
      <p className="mt-1 text-sm text-ink-soft">
        {row.serviceName} · <span className="font-mono">{reference}</span>. Con estos datos el abogado puede empezar a trabajar. Se guarda en cada paso.
      </p>
      {entregables.length > 0 && (
        <div className="mt-4 rounded-2xl border border-line bg-paper p-4 text-sm">
          <p className="font-semibold">Al terminar recibes</p>
          <ul className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
            {entregables.map((e) => (
              <li key={e} className="flex gap-2">
                <span aria-hidden className="text-brand">✓</span>
                {e}
              </li>
            ))}
          </ul>
        </div>
      )}
      <IntakeWizard
        reference={reference}
        form={form}
        initial={intake?.answers ?? prefillFor(form, row.slug)}
        initialWantsCall={intake?.wantsCall ?? false}
        submitted={intake?.status === "enviado"}
        payNext={!!pay?.due && !pay.due.existing}
        reviewNote={intake?.status === "por_corregir" ? intake.reviewNote : null}
      />
    </div>
  );
}
