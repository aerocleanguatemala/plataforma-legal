/**
 * Adaptador de Resend (https://resend.com/docs/api-reference/emails/send-email).
 * POST https://api.resend.com/emails con Authorization: Bearer <RESEND_API_KEY>.
 * Se usa el id del aviso como Idempotency-Key para no duplicar si se reintenta.
 */
export function resendProvider(opts: { apiKey: string; from: string; fetchFn?: typeof fetch }) {
  const f = opts.fetchFn ?? fetch;
  return {
    name: "resend",
    async send(m: { id: string; to: string; subject: string; text: string; html: string }) {
      const res = await f("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${opts.apiKey}`, "Content-Type": "application/json", "Idempotency-Key": `aviso-${m.id}` },
        body: JSON.stringify({ from: opts.from, to: [m.to], subject: m.subject, html: m.html, text: m.text }),
        signal: AbortSignal.timeout(15_000),
      });
      const body = (await res.json().catch(() => ({}))) as { id?: string; message?: string; name?: string };
      if (!res.ok || !body.id) throw new Error(`Resend ${res.status}: ${body.message ?? body.name ?? "respuesta inválida"}`);
      return { id: body.id };
    },
  };
}
