/**
 * Formas de cobro. Se elige con PAYMENT_PROVIDER:
 * - vacío o "transferencia": sin pago en línea. El cliente paga por transferencia y un administrador registra el pago.
 *   Es lo que queda si nadie configura nada, para que nunca se dé por pagado algo que no se cobró.
 * - "prueba": pago simulado dentro del sitio, no cobra nada (para demostraciones). No funciona en el sitio publicado.
 * - "recurrente": Recurrente (Guatemala). Requiere RECURRENTE_SECRET_KEY y, para los avisos, RECURRENTE_WEBHOOK_SECRET.
 * Para agregar otra pasarela (p. ej. la de un banco): implementar PaymentProvider y registrarla en providerFor().
 */
export type CheckoutStatus = "paid" | "unpaid" | "in_progress" | "expired";

export type CheckoutInput = {
  paymentId: string;
  description: string;
  amountCents: number;
  currency: string;
  successUrl: string;
  cancelUrl: string;
  /** Cobro mensual automático (planes). */
  recurringMonthly?: boolean;
};

export interface PaymentProvider {
  name: "transferencia" | "prueba" | "recurrente";
  /** Texto para el cliente junto al botón de pago. */
  label: string;
  createCheckout(input: CheckoutInput): Promise<{ checkoutId: string; url: string }>;
  getCheckoutStatus(checkoutId: string): Promise<CheckoutStatus>;
  /**
   * Cobro mensual de un plan: detenerlo en una fecha (fin del mes pagado), al momento ("ahora"),
   * o deshacer una cancelación programada (null).
   */
  scheduleCancel(checkoutId: string, at: Date | "ahora" | null): Promise<void>;
}

/** Monto mínimo que aceptan las pasarelas en quetzales (Q 5.00). */
export const MIN_CENTS = 500;

const transferencia: PaymentProvider = {
  name: "transferencia",
  label: "Pago por transferencia o depósito bancario.",
  async createCheckout() {
    throw new Error("El pago en línea está apagado");
  },
  async getCheckoutStatus() {
    return "unpaid";
  },
  // No hay cobros automáticos que detener.
  async scheduleCancel() {},
};

const prueba: PaymentProvider = {
  name: "prueba",
  label: "Modo de prueba: no se hace ningún cobro real.",
  async createCheckout({ paymentId }) {
    return { checkoutId: `prueba_${paymentId}`, url: `/pagar/prueba/${paymentId}` };
  },
  // En modo de prueba el pago se marca al confirmar la pantalla simulada; aquí no hay nada que consultar.
  async getCheckoutStatus() {
    return "unpaid";
  },
  // En modo de prueba no hay cobros recurrentes que detener.
  async scheduleCancel() {},
};

const RECURRENTE_API = "https://app.recurrente.com/api";

function recurrenteKey() {
  const key = process.env.RECURRENTE_SECRET_KEY;
  if (!key) throw new Error("Falta RECURRENTE_SECRET_KEY");
  return key;
}

const recurrente: PaymentProvider = {
  name: "recurrente",
  label: "Pago seguro con tarjeta a través de Recurrente.",
  async createCheckout(i) {
    const item: Record<string, unknown> = {
      name: i.description.slice(0, 120),
      amount_in_cents: i.amountCents,
      currency: i.currency,
      quantity: 1,
    };
    if (i.recurringMonthly) Object.assign(item, { charge_type: "recurring", billing_interval: "month", billing_interval_count: 1 });
    const res = await fetch(`${RECURRENTE_API}/checkouts`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-SECRET-KEY": recurrenteKey(), "Idempotency-Key": i.paymentId },
      body: JSON.stringify({ items: [item], success_url: i.successUrl, cancel_url: i.cancelUrl, metadata: i.paymentId }),
    });
    if (!res.ok) throw new Error(`Recurrente respondió ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const data = (await res.json()) as { id?: string; checkout_url?: string };
    if (!data.id || !data.checkout_url) throw new Error("Recurrente no devolvió el enlace de pago");
    return { checkoutId: data.id, url: data.checkout_url };
  },
  async getCheckoutStatus(checkoutId) {
    const res = await fetch(`${RECURRENTE_API}/checkouts/${encodeURIComponent(checkoutId)}`, {
      headers: { "X-SECRET-KEY": recurrenteKey() },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Recurrente respondió ${res.status}`);
    const { status } = (await res.json()) as { status?: string };
    if (status === "paid") return "paid";
    if (status === "payment_in_progress") return "in_progress";
    if (status === "expired") return "expired";
    return "unpaid";
  },
  async scheduleCancel(checkoutId, at) {
    // Recurrente no filtra por checkout: se recorre la lista (más nuevas primero) hasta dar con la suscripción.
    let subId: string | null = null;
    for (let page = 1; page <= 20 && !subId; page++) {
      const res = await fetch(`${RECURRENTE_API}/subscriptions?page=${page}&items=100`, { headers: { "X-SECRET-KEY": recurrenteKey() }, cache: "no-store" });
      if (!res.ok) throw new Error(`Recurrente respondió ${res.status} al buscar la suscripción`);
      const list = (await res.json()) as { id: string; checkout?: { id?: string } }[];
      subId = list.find((s) => s.checkout?.id === checkoutId)?.id ?? null;
      if (list.length < 100) break;
    }
    if (!subId) throw new Error("No se encontró la suscripción en Recurrente");
    const url = `${RECURRENTE_API}/subscriptions/${encodeURIComponent(subId)}`;
    const headers = { "Content-Type": "application/json", "X-SECRET-KEY": recurrenteKey() };
    // https://docs.recurrente.com/referencia-api/api-reference/subscriptions/update-subscription y cancel-subscription
    const res =
      at === "ahora"
        ? await fetch(url, { method: "DELETE", headers, body: "{}" })
        : await fetch(url, { method: "PUT", headers, body: JSON.stringify({ cancel_at: at ? at.toISOString() : "" }) });
    if (!res.ok) throw new Error(`Recurrente respondió ${res.status}: ${(await res.text()).slice(0, 300)}`);
  },
};

export function providerName(): PaymentProvider["name"] {
  if (process.env.PAYMENT_PROVIDER === "recurrente") return "recurrente";
  // En el sitio publicado el modo de prueba activaría planes y trámites sin cobrar.
  if (process.env.PAYMENT_PROVIDER === "prueba" && process.env.VERCEL_ENV !== "production") return "prueba";
  return "transferencia";
}

/** ¿Se puede pagar dentro del sitio? Si no, el cliente paga por transferencia y la firma registra el pago. */
export const onlinePayments = () => providerName() !== "transferencia";

export function providerFor(name: string = providerName()): PaymentProvider {
  return name === "recurrente" ? recurrente : name === "prueba" ? prueba : transferencia;
}
