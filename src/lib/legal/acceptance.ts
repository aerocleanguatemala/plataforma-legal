import "server-only";
import { headers } from "next/headers";
import { db, legalAcceptances } from "@/db";
import { PRIVACY_VERSION, TERMS_VERSION } from "./documentos";
import { PLAN_TERMS_VERSION } from "./planes";

/** Versión que se guarda al aceptar los términos de un plan: generales + del plan (cabe en 40 caracteres). */
export const planAcceptanceVersion = (slug: string) => `${TERMS_VERSION.replace("borrador-", "b-")}|${slug}|${PLAN_TERMS_VERSION.replace("plan-borrador-", "pb-")}`.slice(0, 40);

export type AcceptanceContext = "registro" | "solicitud" | "pago" | "plan";

/** La casilla "Acepto los Términos y la Política de privacidad" del formulario. */
export const acceptedLegal = (fd: FormData) => fd.get("acceptLegal") === "on";

/** Guarda la constancia. Si falla, no bloquea al cliente: se registra el error. */
export async function recordAcceptance(a: { context: AcceptanceContext; userId?: string | null; email?: string | null; subject?: string | null; termsVersion?: string }) {
  try {
    const h = await headers();
    const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null;
    await db.insert(legalAcceptances).values({
      context: a.context,
      userId: a.userId ?? null,
      email: a.email ?? null,
      subject: a.subject ?? null,
      termsVersion: a.termsVersion ?? TERMS_VERSION,
      privacyVersion: PRIVACY_VERSION,
      ip,
      userAgent: h.get("user-agent")?.slice(0, 400) ?? null,
    });
  } catch (e) {
    console.error("recordAcceptance", e);
  }
}
