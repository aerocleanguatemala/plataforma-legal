import type { Metadata } from "next";
import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { contactMessages, db } from "@/db";
import { requireStaff } from "@/lib/staff";
import { ActionForm } from "@/components/action-form";
import { toggleHandled } from "./actions";

export const metadata: Metadata = { title: "Panel · Mensajes" };
const TOPIC = { plan_medida: "Plan a la medida", consulta: "Consulta", otro: "Otro" } as Record<string, string>;
const fmt = (d: Date) => d.toLocaleString("es-GT", { timeZone: "America/Guatemala", dateStyle: "medium", timeStyle: "short" });

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-5">
      <h1 className="text-2xl font-semibold tracking-tight">Mensajes de contacto</h1>
      <p className="mt-1 text-sm text-ink-soft">Lo que llega desde la página de Contacto y los pedidos de plan a la medida.</p>
      <Suspense fallback={<p className="mt-6 text-ink-soft">Cargando…</p>}>
        <List />
      </Suspense>
    </div>
  );
}

async function List() {
  await requireStaff("/admin/mensajes", { adminOnly: true });
  const rows = await db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)).limit(200);
  if (!rows.length) return <p className="mt-6 rounded-2xl border border-dashed border-line p-10 text-center text-ink-soft">Todavía no hay mensajes.</p>;
  return (
    <ul className="mt-6 space-y-3">
      {rows.map((m) => (
        <li key={m.id} className={`rounded-2xl border p-4 text-sm ${m.handled ? "border-line bg-paper/60" : "border-brand/30 bg-white"}`}>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${m.topic === "plan_medida" ? "bg-brand text-white" : "bg-paper ring-1 ring-line"}`}>{TOPIC[m.topic] ?? m.topic}</span>
            <span className="font-medium">{m.name}</span>
            {m.company && <span className="text-ink-soft">· {m.company}</span>}
            <span className="ml-auto text-xs text-ink-soft">{fmt(m.createdAt)}</span>
          </div>
          <p className="mt-2 whitespace-pre-line">{m.message}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 text-ink-soft">
            <a href={`mailto:${m.email}`} className="text-brand hover:underline">{m.email}</a>
            {m.phone && <span>{m.phone}</span>}
            <ActionForm action={toggleHandled} submitLabel={m.handled ? "Marcar pendiente" : "Marcar atendido"} pendingLabel="…" className="ml-auto" buttonClassName="rounded-lg border border-line px-3 py-1 text-xs">
              <input type="hidden" name="id" value={m.id} />
            </ActionForm>
          </div>
        </li>
      ))}
    </ul>
  );
}
