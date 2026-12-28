import { afterEach, describe, expect, it, vi } from "vitest";
import { onlinePayments, providerFor, providerName } from "./providers";

afterEach(() => vi.unstubAllEnvs());

describe("forma de cobro", () => {
  it("sin configurar nada queda en transferencia y no abre pagos en línea", async () => {
    vi.stubEnv("PAYMENT_PROVIDER", "");
    expect(providerName()).toBe("transferencia");
    expect(onlinePayments()).toBe(false);
    await expect(providerFor().createCheckout({ paymentId: "x", description: "x", amountCents: 1000, currency: "GTQ", successUrl: "", cancelUrl: "" })).rejects.toThrow();
  });
  it("el modo de prueba no funciona en el sitio publicado", () => {
    vi.stubEnv("PAYMENT_PROVIDER", "prueba");
    expect(providerName()).toBe("prueba");
    vi.stubEnv("VERCEL_ENV", "production");
    expect(providerName()).toBe("transferencia");
  });
  it("recurrente se activa solo si se pide", () => {
    vi.stubEnv("PAYMENT_PROVIDER", "recurrente");
    expect(providerName()).toBe("recurrente");
  });
});
