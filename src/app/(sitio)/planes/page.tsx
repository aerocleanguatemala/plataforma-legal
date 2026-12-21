import type { Metadata } from "next";
import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { PlanGastosAviso } from "@/components/plan-aviso";
import { PlanCancelacionAviso } from "@/components/plan-cancelacion";
import { formatMoney } from "@/lib/quote/engine";
import { getPublicPlans } from "@/lib/subscriptions/data";
import { planTermsHref } from "@/lib/subscriptions/terms-link";

export const metadata: Metadata = {
  title: "Planes mensuales",
  description: "Asesoría legal para tu empresa con una mensualidad fija y créditos por tipo de servicio.",
};

async function plans() {
  "use cache";
  cacheLife("hours");
  cacheTag("planes");
  return getPublicPlans();
}

export default async function Page() {
  const list = await plans();
  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <h1 className="text-4xl font-semibold tracking-tight">Planes mensuales</h1>
      <p className="mt-3 max-w-2xl text-lg text-ink-soft">
        Para empresas que necesitan a su abogado todos los meses. Cada plan incluye créditos por tipo de servicio: sabes de antemano qué está cubierto y qué se cotiza aparte.
      </p>
      <PlanGastosAviso className="mt-6 max-w-3xl" />
      <PlanCancelacionAviso className="mt-3 max-w-3xl" />
      {list.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-dashed border-line p-10 text-center text-ink-soft">Pronto publicaremos los planes.</p>
      ) : (
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {list.map((p) => (
            <li key={p.id} className="flex flex-col rounded-3xl border border-line p-6">
              <h2 className="text-xl font-semibold">{p.name}</h2>
              <p className="mt-1 min-h-10 text-sm text-ink-soft">{p.description}</p>
              <p className="mt-4 text-2xl font-semibold tabular-nums">
                {p.priceMonthly == null ? "Precio por confirmar" : <>{formatMoney(p.priceMonthly, p.currency)}<span className="text-sm font-normal text-ink-soft"> al mes + IVA</span></>}
              </p>
              <p className="mt-5 text-sm font-medium">Incluye</p>
              <ul className="mt-2 space-y-2 text-sm">
                {p.allowances.map((a) => (
                  <li key={a.id}>
                    <span className="font-medium">{a.quantity == null ? "Sin límite" : a.quantity}</span> · {a.name}{" "}
                    <span className="text-ink-soft">{a.period === "año" ? "al año" : "al mes"}</span>
                    <details className="text-xs text-ink-soft">
                      <summary className="cursor-pointer">Ver servicios</summary>
                      <p className="mt-1">{a.serviceNames.join(" · ")}</p>
                    </details>
                  </li>
                ))}
                {p.features.map((f) => <li key={f}>✓ {f}</li>)}
              </ul>
              {p.restrictions.length > 0 && (
                <details className="mt-4 rounded-xl bg-paper p-3 text-xs text-ink-soft ring-1 ring-line">
                  <summary className="cursor-pointer font-medium text-ink">Aplican restricciones</summary>
                  <ul className="mt-2 list-inside list-disc space-y-1">
                    {p.restrictions.map((r) => <li key={r}>{r}</li>)}
                  </ul>
                </details>
              )}
              <Link href={planTermsHref(p.slug)} className="mt-2 text-xs font-medium text-brand underline">Términos y condiciones del plan {p.name}</Link>
              <div className="mt-auto pt-6">
                <Link href={`/planes/${p.slug}`} className="block rounded-sm bg-ink px-5 py-3 text-center font-medium text-white hover:bg-black">
                  Quiero este plan
                </Link>
              </div>
            </li>
          ))}
          <li className="flex flex-col rounded-3xl bg-ink p-6 text-white md:col-span-3 md:flex-row md:items-center md:justify-between md:gap-6">
            <div>
              <h2 className="text-xl font-semibold">¿Necesitas otra cosa? Pide tu plan hecho a la medida</h2>
              <p className="mt-1 text-white/75">Cuéntanos cuántos contratos, asesorías o casos tiene tu empresa al mes y armamos un plan para ti.</p>
            </div>
            <Link href="/contacto?tema=plan" className="mt-4 shrink-0 rounded-xl bg-white px-5 py-3 text-center font-medium text-ink hover:bg-white/90 md:mt-0">
              Solicitar plan a la medida
            </Link>
          </li>
        </ul>
      )}
      <p className="mt-8 text-sm text-ink-soft">
        Los créditos mensuales se renuevan cada mes desde la fecha de activación y no se acumulan; los anuales, cada 12 meses. Lo que no esté incluido se cotiza aparte, con precio claro antes de empezar.
      </p>
    </div>
  );
}
