"use client";

import { startTransition, useActionState, useState } from "react";
import { savePlan, type PlanState } from "@/app/admin/planes/actions";

const field = "mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-brand";

type Allowance = { key: string; id?: string; name: string; quantity: string; period: "mes" | "año"; serviceIds: string[] };
type ServiceGroup = { category: string; services: { id: string; name: string; area: string | null }[] };

export function PlanEditor(props: {
  id: string;
  name: string;
  description: string;
  price: string;
  features: string;
  restrictions: string;
  isDraft: boolean;
  active: boolean;
  sortOrder: number;
  allowances: { id: string; name: string; quantity: number | null; period: "mes" | "año"; serviceIds: string[] }[];
  groups: ServiceGroup[];
}) {
  const [state, action, pending] = useActionState<PlanState, FormData>(savePlan, {});
  const [rows, setRows] = useState<Allowance[]>(() =>
    props.allowances.map((a) => ({ key: a.id, id: a.id, name: a.name, quantity: a.quantity == null ? "" : String(a.quantity), period: a.period, serviceIds: a.serviceIds })),
  );
  const update = (key: string, patch: Partial<Allowance>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const payload = JSON.stringify(
    rows.map((r) => ({ id: r.id, name: r.name, quantity: r.quantity.trim() === "" ? null : Number(r.quantity), period: r.period, serviceIds: r.serviceIds })),
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
      className="mt-6 space-y-6 text-sm"
    >
      <input type="hidden" name="id" value={props.id} />
      <input type="hidden" name="allowances" value={payload} />
      <section className="grid gap-4 rounded-2xl border border-line p-5 sm:grid-cols-2">
        <label className="block">Nombre del plan<input name="name" defaultValue={props.name} required className={field} /></label>
        <label className="block">
          Mensualidad en quetzales, sin IVA
          <input name="price" defaultValue={props.price} inputMode="decimal" placeholder="Vacío = precio por confirmar" className={field} />
        </label>
        <label className="block sm:col-span-2">Para quién es<input name="description" defaultValue={props.description} className={field} /></label>
        <label className="block sm:col-span-2">
          Otros beneficios (uno por línea)
          <textarea name="features" rows={3} defaultValue={props.features} className={field} placeholder="Respuesta en 24 horas hábiles" />
        </label>
        <label className="block sm:col-span-2">
          Aplican restricciones (una por línea, se muestran al cliente)
          <textarea name="restrictions" rows={3} defaultValue={props.restrictions} className={field} placeholder="En conflictos, el plan cubre la evaluación inicial; el juicio se cotiza aparte." />
        </label>
        <div className="flex flex-wrap gap-5 sm:col-span-2">
          <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={props.active} /> Visible en la página de planes</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="isDraft" defaultChecked={props.isDraft} /> Borrador (precio y contenido sin validar)</label>
          <label className="flex items-center gap-2">Orden<input name="sortOrder" type="number" min={0} defaultValue={props.sortOrder} className="w-20 rounded-lg border border-line px-2 py-1" /></label>
        </div>
      </section>

      <section className="rounded-2xl border border-line p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-semibold">Créditos por tipo de servicio</h2>
            <p className="text-ink-soft">Cuántas solicitudes de estos servicios cubre el plan cada mes (o cada año). Vacío = sin límite.</p>
          </div>
          <button
            type="button"
            onClick={() => setRows((rs) => [...rs, { key: crypto.randomUUID(), name: "", quantity: "1", period: "mes", serviceIds: [] }])}
            className="rounded-lg border border-line px-3 py-1.5"
          >
            Agregar crédito
          </button>
        </div>
        {rows.length === 0 && <p className="mt-4 rounded-lg bg-paper p-3 text-ink-soft">Este plan todavía no incluye créditos.</p>}
        <div className="mt-4 space-y-4">
          {rows.map((r) => (
            <div key={r.key} className="rounded-xl bg-paper p-4" data-credito>
              <div className="flex flex-wrap items-end gap-3">
                <label className="min-w-48 flex-1">
                  Nombre
                  <input value={r.name} onChange={(e) => update(r.key, { name: e.target.value })} placeholder="Contratos sencillos" className={`${field} bg-white`} />
                </label>
                <label className="w-28">
                  Cantidad
                  <input value={r.quantity} onChange={(e) => update(r.key, { quantity: e.target.value.replace(/\D/g, "") })} inputMode="numeric" placeholder="Sin límite" className={`${field} bg-white`} />
                </label>
                <label className="w-28">
                  Cada
                  <select value={r.period} onChange={(e) => update(r.key, { period: e.target.value as "mes" | "año" })} className={`${field} bg-white`}>
                    <option value="mes">mes</option>
                    <option value="año">año</option>
                  </select>
                </label>
                <button type="button" onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))} className="rounded-lg px-3 py-2 text-red-700 hover:bg-red-50">
                  Quitar
                </button>
              </div>
              <details className="mt-3">
                <summary className="cursor-pointer text-ink-soft">
                  Servicios que cubre: <span className="font-medium text-ink">{r.serviceIds.length}</span>
                </summary>
                <div className="mt-2 grid gap-4 sm:grid-cols-2">
                  {props.groups.map((g) => (
                    <fieldset key={g.category}>
                      <legend className="font-medium">{g.category}</legend>
                      {g.services.map((s) => (
                        <label key={s.id} className="mt-1 flex items-start gap-2">
                          <input
                            type="checkbox"
                            className="mt-0.5"
                            checked={r.serviceIds.includes(s.id)}
                            onChange={(e) =>
                              update(r.key, { serviceIds: e.target.checked ? [...r.serviceIds, s.id] : r.serviceIds.filter((x) => x !== s.id) })
                            }
                          />
                          <span>{s.name}</span>
                        </label>
                      ))}
                    </fieldset>
                  ))}
                </div>
              </details>
            </div>
          ))}
        </div>
      </section>

      {state.error && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-red-700">{state.error}</p>}
      {state.ok && <p role="status" className="text-emerald-700">{state.ok}</p>}
      <button disabled={pending} className="rounded-lg bg-ink px-4 py-2 font-medium text-white hover:bg-black disabled:opacity-50">
        {pending ? "Guardando…" : "Guardar plan"}
      </button>
    </form>
  );
}
