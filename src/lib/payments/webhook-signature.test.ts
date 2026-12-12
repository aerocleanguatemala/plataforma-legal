import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifySvixSignature } from "./webhook-signature";

const secret = "whsec_" + Buffer.from("clave-de-prueba-123").toString("base64");
const sign = (id: string, ts: string, body: string) =>
  "v1," + createHmac("sha256", Buffer.from("clave-de-prueba-123")).update(`${id}.${ts}.${body}`).digest("base64");

describe("firma de avisos de la pasarela", () => {
  const body = '{"event_type":"intent.succeeded"}';
  const ts = "1800000000";
  it("acepta una firma válida", () => {
    expect(verifySvixSignature({ secret, id: "msg_1", timestamp: ts, signature: sign("msg_1", ts, body), body, nowSeconds: 1800000010 })).toBe(true);
  });
  it("acepta si una de varias firmas es válida", () => {
    const s = `v1,AAAA ${sign("msg_1", ts, body)}`;
    expect(verifySvixSignature({ secret, id: "msg_1", timestamp: ts, signature: s, body, nowSeconds: 1800000010 })).toBe(true);
  });
  it("rechaza cuerpo alterado, firma ajena o aviso viejo", () => {
    expect(verifySvixSignature({ secret, id: "msg_1", timestamp: ts, signature: sign("msg_1", ts, body), body: body + " ", nowSeconds: 1800000010 })).toBe(false);
    expect(verifySvixSignature({ secret, id: "msg_2", timestamp: ts, signature: sign("msg_1", ts, body), body, nowSeconds: 1800000010 })).toBe(false);
    expect(verifySvixSignature({ secret, id: "msg_1", timestamp: ts, signature: sign("msg_1", ts, body), body, nowSeconds: 1800001000 })).toBe(false);
    expect(verifySvixSignature({ secret, id: null, timestamp: ts, signature: "v1,x", body })).toBe(false);
  });
});
