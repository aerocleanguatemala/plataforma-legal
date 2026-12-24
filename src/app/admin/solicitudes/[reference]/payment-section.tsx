import { desc, eq } from "drizzle-orm";
import { db, payments, serviceRequests } from "@/db";
import { ActionForm } from "@/components/action-form";
import { formatMoney } from "@/lib/quote/engine";
import { onlinePayments, paymentInfoForRequest, providerName } from "@/lib/payments";
import { cancelCharge, registerTransfer, sendCharge } from "./payment-actions";

const STATUS: Record<string, string> = { pendiente: "Pendiente", pagado: "Pagado", fallido: "Fallido", expirado: "Expirado", cancelado: "Cancelado" };
const field = "mt-1 w-full rounded-lg border border-line px-3 py-2";

export async function PaymentSection({ requestId, reference, serviceName, box, isAdmin }: { requestId: string; reference: string; serviceName: string; box: string; isAdmin: boolean }) {
  const list = await db.select().from(payments).where(eq(payments.requestId, requestId)).orderBy(desc(payments.createdAt));
  const paid = list.find((p) => p.status === "pagado");
  const pending = list.find((p) => p.status === "pendiente");
  // Precio del catálogo que vio el cliente: se propone como monto del cobro. El cliente solo puede pagar
  // después de que el abogado lo contacta y envía este cobro (decisión de Pablo, 21 dic 2026).
  const [req] = await db.select({ q: serviceRequests.quoteSnapshot, status: serviceRequests.status }).from(serviceRequests).where(eq(serviceRequests.id, requestId)).limit(1);
  const suggested = req?.q.status === "priced" && req.q.total > 0 ? (req.q.total / 100).toFixed(2) : undefined;
  const waiting = !paid && !pending && (req?.status === "nueva" || req?.status === "en_revision");
  const due = onlinePayments() ? null : ((await paymentInfoForRequest(reference))?.due ?? null);
  return (
    <section className={box} id="pago">
      <h2 className="font-semibold">{onlinePayments() ? "Pago con tarjeta" : "Pago por transferencia"}</h2>
      {providerName() === "prueba" && <p className="mt-1 text-xs text-amber-800">Pasarela en modo de prueba: no se cobra dinero real.</p>}
      {list.length > 0 && (
        <ul className="mt-3 space-y-2 text-sm">
          {list.map((p) => (
            <li key={p.id} className="flex items-start justify-between gap-3">
              <span className="min-w-0">
                <span className="block truncate">{p.description}</span>
                <span className="text-xs text-ink-soft">
                  {STATUS[p.status]} · {(p.paidAt ?? p.createdAt).toLocaleDateString("es-GT", { timeZone: "America/Guatemala", dateStyle: "medium" })}
                  {p.createdBy === "cliente" ? " · al pedir" : ""}
                </span>
              </span>
              <span className={`shrink-0 tabular-nums ${p.status === "pagado" ? "font-semibold text-emerald-700" : ""}`}>{formatMoney(p.amountCents, p.currency)}</span>
            </li>
          ))}
        </ul>
      )}
      {waiting && (
        <p className="mt-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-900 ring-1 ring-amber-200">
          El cliente todavía no puede pagar. Contáctalo, confirma el alcance y el precio, y envía el cobro: ahí se le habilita el pago.
        </p>
      )}
      {!paid && (
        <ActionForm action={sendCharge} submitLabel={pending ? "Reemplazar el cobro" : "Enviar cobro al cliente"} className="mt-4 border-t border-line pt-4 text-sm">
          <input type="hidden" name="requestId" value={requestId} />
          <label className="block">
            <span className="text-ink-soft">Monto total a cobrar (Q, IVA incluido)</span>
            <input name="amount" inputMode="decimal" placeholder="Ej.: 5,600.00" defaultValue={suggested} className={field} />
          </label>
          <label className="mt-3 block">
            <span className="text-ink-soft">Concepto</span>
            <input name="concept" defaultValue={`Honorarios: ${serviceName}`} className={field} />
          </label>
          <p className="mt-2 text-xs text-ink-soft">El cliente recibe un correo y ve en su portal cómo pagar. La solicitud pasa a “Propuesta enviada”.</p>
        </ActionForm>
      )}
      {due && (
        <div className="mt-4 rounded-lg bg-paper p-3 text-sm">
          <p className="font-medium">Falta recibir {formatMoney(due.amountCents, "GTQ")}</p>
          {isAdmin ? (
            <ActionForm action={registerTransfer} submitLabel="Registrar pago recibido" className="mt-2">
              <input type="hidden" name="reference" value={reference} />
              <label className="block">
                <span className="text-ink-soft">Número de boleta o transferencia</span>
                <input name="receipt" maxLength={60} className={`${field} bg-white`} />
              </label>
              <p className="mt-2 text-xs text-ink-soft">Hazlo cuando veas el dinero en la cuenta: el cliente recibe la confirmación y el trámite pasa a “Aceptada”.</p>
            </ActionForm>
          ) : (
            <p className="mt-1 text-xs text-ink-soft">Un administrador registra el pago cuando llegue a la cuenta.</p>
          )}
        </div>
      )}
      {pending && !paid && (
        <ActionForm action={cancelCharge} submitLabel="Cancelar el cobro pendiente" pendingLabel="…" className="mt-2 text-sm" buttonClassName="rounded-lg border border-line px-3 py-1.5 text-xs">
          <input type="hidden" name="requestId" value={requestId} />
        </ActionForm>
      )}
    </section>
  );
}
