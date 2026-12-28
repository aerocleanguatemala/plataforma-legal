import { CONTACT } from "@/lib/brand";

/** Cómo pagar mientras no hay pago en línea. Los datos de la cuenta vienen de TRANSFER_INFO (líneas separadas con "|"). */
export function TransferInstructions({ concept, next }: { concept: string; next: string }) {
  const account = (process.env.TRANSFER_INFO ?? "").split("|").map((l) => l.trim()).filter(Boolean);
  return (
    <section className="rounded-2xl border border-line p-5 text-sm">
      <h2 className="font-semibold">Paga por transferencia o depósito</h2>
      {account.length > 0 ? (
        <ul className="mt-2 space-y-1">
          {account.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-ink-soft">Tu abogado te da los datos de la cuenta cuando te contacte.</p>
      )}
      <p className="mt-3 text-ink-soft">
        Escribe <span className="font-medium text-ink">{concept}</span> en el concepto y envíanos la boleta
        {CONTACT.whatsapp ? (
          <>
            {" "}por <a href={`https://wa.me/${CONTACT.whatsapp}`} className="font-medium text-brand underline">WhatsApp</a>
          </>
        ) : null}
        . {next}
      </p>
    </section>
  );
}
