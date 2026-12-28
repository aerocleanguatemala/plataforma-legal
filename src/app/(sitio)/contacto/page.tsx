import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactForm } from "@/components/contact-form";
import { TrustNote } from "@/components/trust-note";
import { CONTACT } from "@/lib/brand";

export const metadata: Metadata = { title: "Contacto", description: "Escríbenos, pide un plan a la medida o contáctanos por WhatsApp o correo." };

export default function ContactPage({ searchParams }: PageProps<"/contacto">) {
  return (
    <div className="mx-auto max-w-5xl px-5 py-16 sm:py-24">
      <h1 className="text-5xl sm:text-7xl">Contáctanos</h1>
      <p className="mt-5 max-w-2xl text-xl leading-relaxed text-ink-soft">¿Tienes una pregunta o quieres un plan hecho a la medida de tu empresa? Escríbenos y un abogado te responde.</p>
      <TrustNote className="mt-4" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_300px]">
        <div className="rounded-[28px] bg-paper p-6 sm:p-9">
          <Suspense fallback={<ContactForm topic="consulta" />}>
            <Form searchParams={searchParams} />
          </Suspense>
        </div>
        <aside className="space-y-3 text-sm">
          <p className="font-semibold">O escríbenos directo</p>
          {CONTACT.whatsapp ? (
            <a
              href={`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent("Hola, quiero información sobre sus servicios legales.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 font-medium text-emerald-900 ring-1 ring-emerald-200 hover:bg-emerald-100"
            >
              WhatsApp
            </a>
          ) : (
            <p className="flex items-center gap-3 rounded-2xl bg-paper p-4 text-ink-soft ring-1 ring-line">
              WhatsApp (número por confirmar)
            </p>
          )}
          {CONTACT.email ? (
            <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-3 rounded-2xl bg-paper p-4 font-medium ring-1 ring-line hover:ring-ink/30">
              {CONTACT.email}
            </a>
          ) : (
            <p className="flex items-center gap-3 rounded-2xl bg-paper p-4 text-ink-soft ring-1 ring-line">
              Correo (por confirmar)
            </p>
          )}
          <p className="pt-2 text-ink-soft">Te respondemos en menos de 24 horas.</p>
        </aside>
      </div>
    </div>
  );
}

async function Form({ searchParams }: { searchParams: PageProps<"/contacto">["searchParams"] }) {
  const sp = await searchParams;
  const topic = sp.tema === "plan" ? "plan_medida" : "consulta";
  return <ContactForm topic={topic} />;
}
