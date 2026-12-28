import { describe, expect, it, vi } from "vitest";
import { resendProvider } from "./resend";

const msg = { id: "abc", to: "ana@ejemplo.com", subject: "Hola", text: "t", html: "<p>t</p>" };

describe("resendProvider", () => {
  it("envía con autorización, remitente e idempotencia", async () => {
    const fetchFn = vi.fn(async () => new Response(JSON.stringify({ id: "re_1" }), { status: 200 }));
    const r = await resendProvider({ apiKey: "re_key", from: "Marca <avisos@marca.com>", fetchFn }).send(msg);
    expect(r.id).toBe("re_1");
    const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    const h = init.headers as Record<string, string>;
    expect(h.Authorization).toBe("Bearer re_key");
    expect(h["Idempotency-Key"]).toBe("aviso-abc");
    expect(JSON.parse(init.body as string)).toMatchObject({ from: "Marca <avisos@marca.com>", to: ["ana@ejemplo.com"], subject: "Hola" });
  });
  it("un error de Resend se reporta con su mensaje", async () => {
    const fetchFn = vi.fn(async () => new Response(JSON.stringify({ name: "validation_error", message: "domain not verified" }), { status: 403 }));
    await expect(resendProvider({ apiKey: "k", from: "x@y.com", fetchFn }).send(msg)).rejects.toThrow("Resend 403: domain not verified");
  });
});
