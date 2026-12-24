import type { Metadata } from "next";
import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { db, emailOutbox } from "@/db";
import { requireStaff } from "@/lib/staff";

export const metadata: Metadata = { title: "Panel · Correos", robots: { index: false } };

const STATUS = {
  pendiente: ["Pendiente", "bg-paper text-ink-soft ring-line"],
  enviado: ["Enviado", "bg-emerald-50 text-emerald-800 ring-emerald-200"],
  sin_proveedor: ["No enviado (sin proveedor)", "bg-amber-50 text-amber-900 ring-amber-200"],
  error: ["Error", "bg-red-50 text-red-800 ring-red-200"],
} as const;

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-5 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Correos y avisos</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Todo aviso que manda la plataforma. Los correos no llevan detalles del caso: solo la referencia y un enlace al portal o al panel.
      </p>
      <Suspense fallback={<p className="mt-8 text-ink-soft">Cargando…</p>}>
        <List />
      </Suspense>
    </div>
  );
}

async function List() {
  await requireStaff("/admin/correos", { adminOnly: true });
  const rows = await db.select().from(emailOutbox).orderBy(desc(emailOutbox.createdAt)).limit(200);
  const configured = !!process.env.EMAIL_PROVIDER && process.env.EMAIL_PROVIDER !== "ninguno";
  return (
    <>
      {!configured && (
        <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          Resend aún no está activado (faltan la cuenta, el dominio verificado y la clave): los avisos se preparan y quedan aquí, pero <strong>no se envían</strong>.
        </p>
      )}
      {rows.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-line p-10 text-center text-ink-soft">Aún no hay avisos.</p>
      ) : (
        <ul className="mt-6 divide-y divide-line rounded-2xl border border-line text-sm" data-correos>
          {rows.map((m) => (
            <li key={m.id} className="px-4 py-3">
              <details>
                <summary className="grid cursor-pointer gap-1 sm:flex sm:items-center sm:gap-4">
                  <span className="min-w-0 flex-1 font-medium">{m.subject}</span>
                  <span className="break-all text-ink-soft">{m.to}</span>
                  <span className={`w-fit whitespace-nowrap rounded-full px-2 py-0.5 text-xs ring-1 ${STATUS[m.status][1]}`}>{STATUS[m.status][0]}</span>
                  <span className="text-xs text-ink-soft">{m.createdAt.toLocaleString("es-GT", { timeZone: "America/Guatemala", dateStyle: "short", timeStyle: "short" })}</span>
                </summary>
                <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-paper p-3 font-sans text-[13px]">{m.text}</pre>
                {m.error && <p className="mt-2 text-xs text-red-700">{m.error}</p>}
              </details>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
