/** Aviso fijo de los planes (decisión del fundador, 13 dic): el plan cubre solo honorarios y asesoría. */
export const PLAN_GASTOS_TEXTO =
  "Los planes cubren solo honorarios y asesoría. Los gastos (registros, timbres, publicaciones, aranceles, notificaciones, impuestos y pagos a terceros) nunca están incluidos y se pagan aparte, al costo.";

export function PlanGastosAviso({ className = "" }: { className?: string }) {
  return (
    <p role="note" className={`rounded-3xl bg-brand-soft p-6 leading-relaxed ${className}`}>
      <span className="mb-2 block text-xl">Gastos no incluidos.</span> {PLAN_GASTOS_TEXTO.replace("Los planes cubren", "El plan cubre")}
    </p>
  );
}
