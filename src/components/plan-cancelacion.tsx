import Link from "next/link";

/** Reglas de permanencia y cancelación de los planes (aprobadas por Pablo el 13 y el 21 dic). Detalle en /terminos#cancelacion-planes. */
export function PlanCancelacionAviso({ className = "" }: { className?: string }) {
  return (
    <div role="note" className={`rounded-xl bg-paper px-4 py-3 text-sm text-ink-soft ring-1 ring-line ${className}`}>
      <p className="font-semibold text-ink">Permanencia y cancelación</p>
      <ul className="mt-1.5 list-disc space-y-1 pl-5">
        <li>Los planes con litigio tienen permanencia mínima de 12 meses.</li>
        <li>
          Si cancelas antes o dejas de pagar, pagas lo menor entre el litigio ya trabajado (según su etapa) y los meses que faltan. Si no se paga, la firma
          renuncia al patrocinio del caso.
        </li>
        <li>Si un cobro no pasa, tienes 10 días para ponerte al día; después se suspende el plan, cuidando los plazos de tus procesos.</li>
        <li>Pago mensual: para cancelar avisa con al menos 2 meses. Pago anual: no hay devolución; el plan sigue hasta el fin del año pagado y no se renueva.</li>
        <li>Al terminar el plan, la firma deja de atender los asuntos que cubría y debes nombrar a otro abogado antes de esa fecha.</li>
      </ul>
      <p className="mt-1.5">
        Detalle en los{" "}
        <Link href="/terminos#cancelacion-planes" className="font-medium text-brand underline">Términos y condiciones</Link>.
      </p>
    </div>
  );
}
