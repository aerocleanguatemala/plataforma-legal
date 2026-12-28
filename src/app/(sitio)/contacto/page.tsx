import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactForm } from "@/components/contact-form";
import { TrustNote } from "@/components/trust-note";
import { CONTACT } from "@/lib/brand";

export const metadata: Metadata = { title: "Contacto", description: "Escríbenos, pide un plan a la medida o contáctanos por WhatsApp o correo." };

export default function ContactPage({ searchParams }: PageProps<"/contacto">) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
      <h1 className="text-5xl sm:text-7xl">Contáctanos</h1>
      <p className="mt-5 max-w-2xl text-xl leading-relaxed text-ink-soft">¿Tienes una pregunta o quieres un plan hecho a la medida de tu empresa? Escríbenos y un abogado te responde.</p>
      <TrustNote className="mt-4" />
      <div className="mt-10 grid items-start gap-5 lg:grid-cols-[1fr_360px]">
        <div className="rounded-[28px] bg-paper p-6 sm:p-9">
          <Suspense fallback={<ContactForm topic="consulta" />}>
            <Form searchParams={searchParams} />
          </Suspense>
        </div>
        <aside className="rounded-[28px] bg-ink p-7 text-white sm:p-9">
          <h2 className="text-2xl">O búscanos directo</h2>
          <dl className="mt-7 space-y-7 text-lg leading-relaxed">
            <div>
              <dt className="text-base text-white/65">WhatsApp</dt>
              <dd>
                {CONTACT.whatsapp ? (
                  <a href={`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent("Hola, quiero información sobre sus servicios legales.")}`} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">
                    +{CONTACT.whatsapp.replace(/^(502)(\d{4})(\d{4})$/, "$1 $2 $3")}
                  </a>
                ) : "Por confirmar"}
              </dd>
            </div>
            <div>
              <dt className="text-base text-white/65">Correo</dt>
              <dd>{CONTACT.email ? <a href={`mailto:${CONTACT.email}`} className="wrap-anywhere text-gold hover:underline">{CONTACT.email}</a> : "Por confirmar"}</dd>
            </div>
            <div>
              <dt className="text-base text-white/65">Oficina</dt>
              <dd>
                {CONTACT.address.street}<br />{CONTACT.address.building}<br />{CONTACT.address.city}
                <a href={CONTACT.address.map} target="_blank" rel="noopener noreferrer" className="mt-2 block text-gold hover:underline">Cómo llegar ›</a>
              </dd>
            </div>
          </dl>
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
