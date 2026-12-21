"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db, serviceCategories, serviceRequests, requestEvents, services } from "@/db";
import { adminEmails, queueEmails } from "@/lib/email/send";
import { templates } from "@/lib/email/templates";
import { and, eq } from "drizzle-orm";
import { computeQuote } from "@/lib/quote/engine";
import { pricingConfigSchema, type Answers } from "@/lib/quote/types";
import { newReference } from "@/lib/requests/reference";
import { recordAcceptance } from "@/lib/legal/acceptance";
import { getSession } from "@/lib/session";
import { resolveClient } from "@/lib/clients";
import { isLitigationCategory } from "@/db/data/rubros";
import { MIN_CENTS } from "@/lib/payments/providers";
import { formForService } from "@/lib/intake/forms";
import { ensurePhases } from "@/lib/phases";

export type SubmitState = {
  error?: string;
  fieldErrors?: Partial<Record<string, string>>;
  /** Valores enviados, para no borrar lo que el cliente escribió si hay un error. */
  values?: Partial<Record<"contactName" | "contactEmail" | "contactPhone" | "companyName" | "message", string>>;
  /** Para pedir y pagar un servicio con precio fijo hace falta una cuenta (ahí llena sus datos y sigue su trámite). */
  needsAccount?: boolean;
};

const contactSchema = z.object({
  slug: z.string().min(1).max(120),
  answers: z.string().max(20_000),
  contactName: z.string().trim().min(3, "Escribe tu nombre completo").max(200),
  contactEmail: z.string().trim().toLowerCase().email("Correo inválido").max(200),
  contactPhone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{7,19}$/, "Teléfono inválido"),
  companyName: z.string().trim().max(200).optional(),
  message: z.string().trim().max(4000).optional(),
  acceptTerms: z.literal("on", { error: "Debes aceptar los términos" }),
  acceptPrivacy: z.literal("on", { error: "Debes aceptar los Términos y condiciones y la Política de privacidad" }),
});

const answersSchema = z.record(z.string().max(60), z.union([z.string().max(4000), z.number(), z.boolean()]));

export async function submitRequest(_prev: SubmitState, formData: FormData): Promise<SubmitState> {
  const raw = Object.fromEntries(
    ["slug", "answers", "contactName", "contactEmail", "contactPhone", "companyName", "message", "acceptTerms", "acceptPrivacy"].map(
      (k) => [k, formData.get(k) ?? undefined],
    ),
  );
  const values = Object.fromEntries(
    (["contactName", "contactEmail", "contactPhone", "companyName", "message"] as const).map((k) => [
      k,
      typeof raw[k] === "string" ? (raw[k] as string).slice(0, 4000) : "",
    ]),
  ) as SubmitState["values"];
  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      fieldErrors[key] ??= issue.message;
    }
    return { error: "Revisa los campos marcados.", fieldErrors, values };
  }
  const input = parsed.data;

  let answers: Answers;
  try {
    answers = answersSchema.parse(JSON.parse(input.answers));
  } catch {
    return { error: "No pudimos leer tus respuestas. Recarga la página e intenta de nuevo.", values };
  }

  // Se lee directo de la base (sin caché) para cotizar con el precio vigente.
  const [service] = await db
    .select()
    .from(services)
    .where(and(eq(services.slug, input.slug), eq(services.active, true)))
    .limit(1);
  if (!service) return { error: "Este servicio ya no está disponible.", values };

  const pricing = pricingConfigSchema.parse(service.pricing);
  // Solo se guardan respuestas a preguntas que existen en la configuración.
  const allowed = new Set(pricing.questions.map((q) => q.key));
  answers = Object.fromEntries(Object.entries(answers).filter(([k]) => allowed.has(k)));

  // El servidor recalcula: nunca se confía en el precio calculado en el navegador.
  const quote = computeQuote(pricing, answers);
  if (quote.status === "incomplete") {
    return { error: "Faltan respuestas obligatorias sobre el servicio.", values };
  }

  const session = await getSession();
  const payNow = service.priceConfirmed && quote.status === "priced" && quote.total >= MIN_CENTS;
  if (payNow && !session) return { needsAccount: true, values };
  const now = new Date();
  let reference = "";
  for (let attempt = 0; attempt < 5; attempt++) {
    reference = newReference();
    try {
      await db.transaction(async (tx) => {
        const clientId = await resolveClient(tx, {
          contactName: input.contactName,
          contactEmail: input.contactEmail,
          contactPhone: input.contactPhone,
          companyName: input.companyName || null,
        });
        const [created] = await tx
          .insert(serviceRequests)
          .values({
            reference,
            serviceId: service.id,
            userId: session?.user.id ?? null,
            clientId,
            contactName: input.contactName,
            contactEmail: input.contactEmail,
            contactPhone: input.contactPhone,
            companyName: input.companyName || null,
            message: input.message || null,
            answers,
            quoteSnapshot: quote,
            pricingSnapshot: pricing,
            priceShownToClient: service.priceConfirmed,
            acceptedTermsAt: now,
            acceptedPrivacyAt: now,
          })
          .returning({ id: serviceRequests.id });
        await tx.insert(requestEvents).values({
          requestId: created.id,
          type: "creada",
          actor: "cliente",
          data: { quoteStatus: quote.status, total: quote.total },
        });
      });
      break;
    } catch (e) {
      const code = (e as { code?: string; cause?: { code?: string } }).code ?? (e as { cause?: { code?: string } }).cause?.code;
      if (code === "23505" && attempt < 4) continue; // referencia repetida: reintentar
      console.error("submitRequest", e);
      return { error: "No pudimos guardar tu solicitud. Intenta de nuevo en un momento.", values };
    }
  }

  const [cat] = await db.select({ slug: serviceCategories.slug }).from(serviceCategories).where(eq(serviceCategories.id, service.categoryId)).limit(1);
  const [created] = await db.select({ id: serviceRequests.id }).from(serviceRequests).where(eq(serviceRequests.reference, reference)).limit(1);
  try {
    await queueEmails([
      {
        kind: "solicitud_recibida",
        to: input.contactEmail,
        requestId: created?.id,
        ...templates.solicitudRecibida({ name: input.contactName, reference, serviceName: service.name, hasAccount: !!session }),
      },
      ...(await adminEmails()).map((to) => ({
        kind: "nueva_solicitud",
        to,
        requestId: created?.id,
        ...templates.nuevaSolicitudFirma({ reference, serviceName: service.name, litigation: isLitigationCategory(cat?.slug) }),
      })),
    ]);
  } catch (e) {
    console.error("avisos de nueva solicitud", e); // un fallo de aviso no debe perder la solicitud
  }

  await recordAcceptance({ context: "solicitud", userId: session?.user.id, email: input.contactEmail, subject: reference });
  if (created) await ensurePhases(created.id).catch((e) => console.error("fases", e));
  // Precio fijo confirmado: primero el cliente llena sus datos; un abogado lo contacta, confirma y le envía
  // el enlace de pago (decisión de Pablo, 21 dic 2026: nadie paga antes de hablar con el abogado).
  if (payNow) redirect(formForService(service.slug) ? `/portal/solicitudes/${reference}/requisitos` : `/portal/solicitudes/${reference}?nueva=1`);
  // Con cuenta y formulario, los requisitos van antes de cotizar o pagar (pedido de Pablo, 15 dic).
  if (session && formForService(service.slug)) redirect(`/portal/solicitudes/${reference}/requisitos`);
  redirect(session ? `/portal/solicitudes/${reference}?nueva=1` : `/solicitud/${reference}`);
}
