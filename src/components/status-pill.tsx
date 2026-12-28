import { STATUS_LABELS } from "@/lib/requests/status";

export function StatusPill({ status }: { status: keyof typeof STATUS_LABELS }) {
  const color =
    status === "completada"
      ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
      : ["rechazada", "cancelada"].includes(status)
        ? "bg-paper text-ink-soft ring-line"
        : "bg-brand-soft text-brand-dark ring-brand/20";
  return <span className={`rounded-full px-2.5 py-0.5 text-xs ring-1 ${color}`}>{STATUS_LABELS[status]}</span>;
}
