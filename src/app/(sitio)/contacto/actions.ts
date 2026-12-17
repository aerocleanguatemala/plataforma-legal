"use server";

import { z } from "zod";
import { contactMessages, db } from "@/db";
import { adminEmails, queueEmails } from "@/lib/email/send";
import { templates } from "@/lib/email/templates";

export type ContactState = { error?: string; ok?: string; nonce?: number };

const TOPICS = ["plan_medida", "consulta", "otro"] as const;

const schema = z.object({
  name: z.string().trim().min(2, "Escribe tu nombre.").max(120),
  email: z.email("Revisa tu correo.").max(200),
  phone: z.string().trim().max(40).optional().default(""),
  company: z.string().trim().max(160).optional().default(""),
  topic: z.enum(TOPICS),
  message: z.string().trim().min(10, "Cuéntanos un poco más (al menos una frase).").max(4000),
  acceptPrivacy: z.literal("on", { message: "Acepta la política de privacidad para enviar." }),
  website: z.string().max(0).optional(), // campo trampa contra bots: las personas no lo ven
});

/** Mensaje desde la página de Contacto (o "Quiero un plan a la medida"). Se guarda y se avisa a los administradores. */
export async function sendContact(_prev: ContactState, fd: FormData): Promise<ContactState> {
  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) {
    if (parsed.error.issues.some((i) => i.path[0] === "website")) return { ok: "¡Gracias! Te escribimos pronto.", nonce: Date.now() };
    return { error: parsed.error.issues[0].message };
  }
  const d = parsed.data;
  await db.insert(contactMessages).values({ name: d.name, email: d.email, phone: d.phone || null, company: d.company || null, topic: d.topic, message: d.message });
  const to = await adminEmails();
  await queueEmails(to.map((email) => ({ kind: "contacto", to: email, ...templates.contactoFirma({ topic: d.topic }) }))).catch((e) => console.error("aviso de contacto", e));
  return { ok: "¡Gracias! Recibimos tu mensaje y te respondemos en menos de 24 horas.", nonce: Date.now() };
}
