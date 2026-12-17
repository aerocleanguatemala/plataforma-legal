import { desc, eq } from "drizzle-orm";
import { db, payments } from "@/db";
import { ActionForm } from "@/components/action-form";
import { formatMoney } from "@/lib/quote/engine";
import { providerName } from "@/lib/payments";
import { cancelCharge, sendCharge } from "./payment-actions";

const STATUS: Record<string, string> = { pendiente: "Pendiente", pagado: "Pagado", fallido: "Fallido", expirado: "Expirado", cancelado: "Cancelado" };
const field = "mt-1 w-full rounded-lg border border-line px-3 py-2";

export async function PaymentSection({ requestId, serviceName, box }: { requestId: string; serviceName: string; box: string }) {
  const list = await db.select().from(payments).where(eq(payments.requestId, requestId)).orderBy(desc(payments.createdAt));
  const paid = list.find((p) => p.status === "pagado");
  const pending = list.find((p) => p.status === "pendiente");
  return (
    <section className={box} id="pago">
      <h2 className="font-semibold">Pago con tarjeta</h2>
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
      {!paid && (
        <ActionForm action={sendCharge} submitLabel={pending ? "Reemplazar el cobro" : "Enviar cobro al cliente"} className="mt-4 border-t border-line pt-4 text-sm">
          <input type="hidden" name="requestId" value={requestId} />
          <label className="block">
            <span className="text-ink-soft">Monto total a cobrar (Q, IVA incluido)</span>
            <input name="amount" inputMode="decimal" placeholder="Ej.: 5,600.00" className={field} />
          </label>
          <label className="mt-3 block">
            <span className="text-ink-soft">Concepto</span>
            <input name="concept" defaultValue={`Honorarios: ${serviceName}`} className={field} />
          </label>
          <p className="mt-2 text-xs text-ink-soft">El cliente recibe un correo con el enlace y ve el botón de pago en su portal. La solicitud pasa a “Propuesta enviada”.</p>
        </ActionForm>
      )}
      {pending && !paid && (
        <ActionForm action={cancelCharge} submitLabel="Cancelar el cobro pendiente" pendingLabel="…" className="mt-2 text-sm" buttonClassName="rounded-lg border border-line px-3 py-1.5 text-xs">
          <input type="hidden" name="requestId" value={requestId} />
        </ActionForm>
      )}
    </section>
  );
}
