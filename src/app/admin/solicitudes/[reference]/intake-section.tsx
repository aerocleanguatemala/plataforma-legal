import { eq } from "drizzle-orm";
import { db, requestIntakes } from "@/db";
import { formById } from "@/lib/intake/forms";
import { progress, summarize, unsureLabels, type SummaryItem } from "@/lib/intake/logic";

const fmt = (d: Date) => d.toLocaleString("es-GT", { timeZone: "America/Guatemala", dateStyle: "medium", timeStyle: "short" });

/** Requisitos que el cliente llenó en el portal, en forma legible para el abogado. */
export async function IntakeSection({ requestId, formId }: { requestId: string; formId: string | null }) {
  const [intake] = await db.select().from(requestIntakes).where(eq(requestIntakes.requestId, requestId)).limit(1);
  const form = formById(intake?.formId ?? formId ?? "");
  if (!form) return null;

  const box = "rounded-2xl border border-line p-5";
  if (!intake)
    return (
      <section className={box} id="requisitos">
        <h2 className="font-semibold">Requisitos</h2>
        <p className="mt-2 text-sm text-ink-soft">El cliente todavía no empieza el formulario de requisitos ({form.title.toLowerCase()}).</p>
      </section>
    );

  const sections = summarize(form, intake.answers);
  const unsure = unsureLabels(form, intake.answers);
  const prog = progress(form, intake.answers);

  return (
    <section className={box} id="requisitos">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Requisitos</h2>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs ring-1 ${
            intake.status === "enviado" ? "bg-emerald-50 text-emerald-800 ring-emerald-200" : "bg-amber-50 text-amber-900 ring-amber-200"
          }`}
        >
          {intake.status === "enviado" ? `Enviados ${fmt(intake.submittedAt!)}` : `Borrador · ${prog.done} de ${prog.total} pasos`}
        </span>
      </div>
      {intake.consentAt && <p className="mt-1 text-xs text-ink-soft">Autorizó compartir la información el {fmt(intake.consentAt)}.</p>}
      {(intake.wantsCall || unsure.length > 0) && (
        <div className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-950 ring-1 ring-amber-200">
          {intake.wantsCall && <p className="font-medium">Pidió que un abogado lo llame.</p>}
          {unsure.length > 0 && (
            <>
              <p className={intake.wantsCall ? "mt-1" : "font-medium"}>Marcó &quot;No sé&quot; en:</p>
              <ul className="ml-4 list-disc">
                {unsure.map((u) => (
                  <li key={u}>{u}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
      <div className="mt-4 space-y-5">
        {sections.map((s) => (
          <div key={s.key}>
            <h3 className="text-sm font-semibold">{s.title}</h3>
            <Items items={s.items} />
          </div>
        ))}
      </div>
    </section>
  );
}

function Items({ items }: { items: SummaryItem[] }) {
  return (
    <dl className="mt-2 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
      {items.map((it, i) =>
        it.group ? (
          <div key={i} className="sm:col-span-2">
            <dt className="text-ink-soft">{it.label}</dt>
            <dd>
              {it.group.length === 0 ? (
                <span className="text-ink-soft">—</span>
              ) : (
                <div className="mt-1 space-y-2">
                  {it.group.map((g) => (
                    <div key={g.title} className="rounded-lg bg-paper p-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{g.title}</p>
                      <Items items={g.items} />
                    </div>
                  ))}
                </div>
              )}
            </dd>
          </div>
        ) : (
          <div key={i} className="min-w-0">
            <dt className="text-ink-soft">{it.label}</dt>
            <dd className="whitespace-pre-wrap break-words">
              {it.file ? (
                <a className="text-brand hover:underline" href={`/admin/documentos/${it.file.id}`}>
                  {it.file.name}
                </a>
              ) : (
                (it.value ?? (it.unsure ? null : <span className="text-ink-soft">—</span>))
              )}
              {it.unsure && <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-900">No sabe</span>}
            </dd>
          </div>
        ),
      )}
    </dl>
  );
}
