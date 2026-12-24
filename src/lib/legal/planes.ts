/**
 * Términos y condiciones de cada plan (pedido de Pablo, 21 dic 2026: "cada plan debe tener sus términos y condiciones").
 *
 * - Precio y cupos salen de los datos del plan (subscription_plans y plan_allowances).
 * - Las restricciones, la permanencia y la cancelación salen de src/db/data/planes-restricciones.ts (terminosDelPlan),
 *   la única fuente de esas reglas y cifras. Aquí no se repiten.
 * - Los Términos generales remiten a estas páginas y, si algo no coincide, mandan las del plan.
 */
import { terminosDelPlan, type PlanSlug } from "@/db/data/planes-restricciones";
import { formatMoney } from "@/lib/quote/engine";
import type { LegalDoc, LegalSection } from "./documentos";

/** Sube esta versión al cambiar el texto de estas páginas; se guarda con cada aceptación al pagar un plan. */
export const PLAN_TERMS_VERSION = "plan-borrador-2026-12-21d";

/** El pago anual equivale a 10 mensualidades (2 meses gratis). Aprobado por Pablo, 21 dic. */
export const MESES_PAGO_ANUAL = 10;

export type PlanForTerms = {
  slug: string;
  name: string;
  priceMonthly: number | null;
  currency?: string;
  features: string[];
};
export type AllowanceForTerms = { name: string; quantity: number | null; period: "mes" | "año" };

export { planTermsHref } from "@/lib/subscriptions/terms-link";

const PLANES_CON_TERMINOS: PlanSlug[] = ["arranque", "pyme", "empresa"];
export const hasPlanTerms = (slug: string): slug is PlanSlug => (PLANES_CON_TERMINOS as string[]).includes(slug);

const slugId = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const cupo = (a: AllowanceForTerms) => `${a.quantity ?? "Sin límite de"} ${a.period === "año" ? "al año" : "al mes"}: ${a.name}.`;
const conPunto = (t: string) => (/[.!?]$/.test(t) ? t : `${t}.`);
/** Beneficios que no repiten un cupo ni el precio anual (esos ya salen en sus secciones). */
const beneficios = (features: string[]) => features.filter((f) => !/^\d|^Pago anual|^Hasta \d/i.test(f)).map(conPunto);

export function planTerms(plan: PlanForTerms & { slug: PlanSlug }, allowances: AllowanceForTerms[]): LegalDoc {
  const cur = plan.currency ?? "GTQ";
  const mensual = plan.priceMonthly;
  const sections: LegalSection[] = [];
  const add = (sec: Omit<LegalSection, "title"> & { title: string }) =>
    sections.push({ ...sec, title: `${sections.length + 1}. ${sec.title}` });

  add({
    id: "precio",
    title: "Precio y forma de pago",
    list:
      mensual === null
        ? ["El precio del plan está por confirmar."]
        : [
            `Pago mensual: ${formatMoney(mensual, cur)} al mes, más IVA.`,
            `Pago anual: ${formatMoney(mensual * MESES_PAGO_ANUAL, cur)} al año, más IVA. Equivale a ${MESES_PAGO_ANUAL} mensualidades: dos meses gratis.`,
            "Pagas por transferencia o depósito, cada mes o cada año, según la forma de pago que elijas. El plan se activa cuando confirmamos el primer pago.",
          ],
    body: [],
  });

  add({
    id: "incluye",
    title: "Qué incluye",
    list: [...allowances.map(cupo), ...beneficios(plan.features)],
    body: [],
  });

  for (const s of terminosDelPlan(plan.slug)) {
    add({ id: slugId(s.titulo), title: s.titulo, list: s.items, body: [] });
  }

  add({
    id: "generales",
    title: "Términos generales",
    body: [
      "Además de estas condiciones, aplican los Términos y condiciones generales y la Política de privacidad (datos, confidencialidad, responsabilidad y pagos). Si algo no coincide, mandan estas condiciones del plan.",
    ],
    pending:
      "Confirmar los 10 días de gracia y las cifras propuestas: horas y rondas de cambios por documento, firmas por legalización, aviso para cancelar una asesoría, días para entregar información, documentos en trámite a la vez, puntos por acta, socios por sociedad, litigio solo en el departamento de Guatemala y aviso para cambiar condiciones.",
  });

  return {
    title: `Términos y condiciones del Plan ${plan.name}`,
    intro: [
      `Estas condiciones aplican al Plan ${plan.name}. Al contratarlo y pagarlo aceptas estas condiciones, los Términos y condiciones generales y la Política de privacidad.`,
    ],
    sections,
  };
}
