/** Aviso fijo de los planes (decisión del fundador, 13 dic): el plan cubre solo honorarios y asesoría. */
export const PLAN_GASTOS_TEXTO =
  "Los planes cubren solo honorarios y asesoría. Los gastos (registros, timbres, publicaciones, aranceles, notificaciones, impuestos y pagos a terceros) nunca están incluidos y se pagan aparte, al costo.";

export function PlanGastosAviso({ className = "" }: { className?: string }) {
  return (
    <p role="note" className={`rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200 ${className}`}>
      <span className="font-semibold">Gastos no incluidos.</span> {PLAN_GASTOS_TEXTO.replace("Los planes cubren", "El plan cubre")}
    </p>
  );
}
