import type { Metadata } from "next";
import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { PlanGastosAviso } from "@/components/plan-aviso";
import { PlanCancelacionAviso } from "@/components/plan-cancelacion";
import { Foto } from "@/components/foto";
import { PlanCards, PlanCompare } from "@/components/plan-cards";
import { getPublicPlans } from "@/lib/subscriptions/data";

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
    <>
      <section className="relative isolate overflow-hidden bg-black px-5 py-20 text-white sm:py-28">
        <Foto name="portada" priority className="-z-10 opacity-50" />
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-black/60 via-black/40 to-black" />
        <div className="mx-auto max-w-6xl">
          <h1 className="text-center text-5xl leading-[1.08] sm:text-7xl">Planes mensuales</h1>
          <p className="mx-auto mt-6 max-w-3xl text-balance text-center text-xl leading-relaxed text-white/85">
            Para empresas que necesitan a su abogado todos los meses. Cada plan incluye créditos por tipo de servicio: sabes de antemano qué está cubierto y qué se cotiza aparte.
          </p>
          {list.length === 0 ? (
            <p className="mt-14 rounded-[28px] border border-white/20 p-10 text-center text-white/80">Pronto publicaremos los planes.</p>
          ) : (
            <div className="mt-14 lg:mt-24"><PlanCards plans={list} full /></div>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 py-20 sm:py-28">
        {list.length > 1 && (
          <section>
            <h2 className="text-4xl font-light sm:text-6xl">Compara los planes</h2>
            <div className="mt-10"><PlanCompare plans={list} /></div>
          </section>
        )}
        <p className="mt-8 max-w-3xl text-ink-soft">
          Los créditos mensuales se renuevan cada mes desde la fecha de activación y no se acumulan; los anuales, cada 12 meses. Lo que no esté incluido se cotiza aparte, con precio claro antes de empezar.
        </p>
        <div className="mt-14 grid items-start gap-5 lg:grid-cols-2">
          <PlanGastosAviso />
          <PlanCancelacionAviso />
        </div>
        <section className="mt-20 rounded-[28px] bg-black p-8 text-white sm:p-12 md:flex md:items-center md:justify-between md:gap-10">
          <div>
            <h2 className="text-3xl font-light sm:text-4xl">¿Necesitas otra cosa? Pide tu plan hecho a la medida</h2>
            <p className="mt-3 max-w-2xl text-lg text-white/75">Cuéntanos cuántos contratos, asesorías o casos tiene tu empresa al mes y armamos un plan para ti.</p>
          </div>
          <Link href="/contacto?tema=plan" className="mt-7 inline-block shrink-0 rounded-full bg-gold px-7 py-3.5 text-center text-lg font-medium text-ink hover:brightness-110 md:mt-0">
            Solicitar plan a la medida
          </Link>
        </section>
      </div>
    </>
  );
}
