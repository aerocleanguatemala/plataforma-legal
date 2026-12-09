import "server-only";
import { after } from "next/server";
import { eq, inArray } from "drizzle-orm";
import { db, emailOutbox, user } from "@/db";
import type { Email } from "./templates";
import { resendProvider } from "./resend";

/**
 * Proveedor de envío. Mientras no se configure uno (EMAIL_PROVIDER), los avisos quedan en la bandeja
 * /admin/correos como "sin proveedor" y NO se envían. Para conectar uno, se agrega aquí su adaptador.
 */
type Provider = { name: string; send: (m: { id: string; to: string; subject: string; text: string; html: string }) => Promise<{ id: string }> };

function provider(): Provider | null {
  switch (process.env.EMAIL_PROVIDER) {
    case undefined:
    case "":
    case "ninguno":
      return null;
    case "resend": {
      const apiKey = process.env.RESEND_API_KEY;
      const from = process.env.EMAIL_FROM;
      if (!apiKey || !from) throw new Error("Faltan RESEND_API_KEY o EMAIL_FROM");
      return resendProvider({ apiKey, from });
    }
    default:
      throw new Error(`EMAIL_PROVIDER desconocido: ${process.env.EMAIL_PROVIDER}`);
  }
}

type Db = Pick<typeof db, "insert">;
export type Outgoing = Email & { kind: string; to: string; requestId?: string | null };

/** Guarda los avisos (dentro de la transacción si se pasa) y los envía al terminar la respuesta. */
export async function queueEmails(msgs: Outgoing[], tx: Db = db) {
  const list = msgs.filter((m) => m.to);
  if (list.length === 0) return;
  const rows = await tx
    .insert(emailOutbox)
    .values(list.map((m) => ({ kind: m.kind, to: m.to, subject: m.subject, text: m.text, html: m.html, requestId: m.requestId ?? null })))
    .returning({ id: emailOutbox.id });
  const ids = rows.map((r) => r.id);
  try {
    after(() => deliver(ids));
  } catch {
    // Fuera de una petición (scripts): se envía de inmediato.
    await deliver(ids);
  }
}

export async function deliver(ids: string[]) {
  if (ids.length === 0) return;
  let p: Provider | null;
  try {
    p = provider();
  } catch (e) {
    await db.update(emailOutbox).set({ status: "error", error: String(e) }).where(inArray(emailOutbox.id, ids));
    return;
  }
  if (!p) {
    await db.update(emailOutbox).set({ status: "sin_proveedor" }).where(inArray(emailOutbox.id, ids));
    return;
  }
  const rows = await db.select().from(emailOutbox).where(inArray(emailOutbox.id, ids));
  for (const m of rows) {
    if (m.status !== "pendiente") continue;
    try {
      const r = await p.send(m);
      await db.update(emailOutbox).set({ status: "enviado", provider: p.name, providerId: r.id, sentAt: new Date() }).where(eq(emailOutbox.id, m.id));
    } catch (e) {
      await db.update(emailOutbox).set({ status: "error", provider: p.name, error: String(e).slice(0, 500) }).where(eq(emailOutbox.id, m.id));
    }
  }
}

/** Correos de los administradores (para avisos internos de la firma). */
export async function adminEmails() {
  return (await db.select({ email: user.email }).from(user).where(eq(user.role, "admin"))).map((u) => u.email);
}
