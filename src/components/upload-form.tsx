"use client";

import { useActionState, useState } from "react";
import { uploadDocument, type UploadState } from "@/app/(sitio)/portal/solicitudes/[reference]/actions";

const MAX = 10 * 1024 * 1024;

export function UploadForm({ reference }: { reference: string }) {
  const [state, action, pending] = useActionState<UploadState, FormData>(uploadDocument, {});
  // La selección vale solo para el resultado actual: al terminar una subida, React limpia el formulario
  // y aquí el archivo elegido deja de contar (sin efectos ni estado extra).
  const [picked, setPicked] = useState<{ file: File | null; for: UploadState }>({ file: null, for: state });
  const file = picked.for === state ? picked.file : null;
  const tooBig = !!file && file.size > MAX;

  return (
    <form action={action} className="rounded-2xl border border-dashed border-line p-5">
      <input type="hidden" name="reference" value={reference} />
      <p className="text-sm font-medium">Subir un documento</p>
      <p className="mt-0.5 text-xs text-ink-soft">PDF, Word, JPG o PNG. Máximo 10 MB. Solo tú y la firma pueden verlo.</p>
      <label className="mt-3 flex cursor-pointer items-center gap-3 rounded-xl border border-line px-3 py-2.5 text-sm hover:bg-paper focus-within:ring-2 focus-within:ring-brand">
        <span className="shrink-0 rounded-lg bg-ink px-3 py-1.5 font-medium text-white">Elegir archivo</span>
        <span className={`min-w-0 truncate ${file ? "" : "text-ink-soft"}`}>{file ? file.name : "Ningún archivo elegido"}</span>
        <input
          type="file"
          name="file"
          required
          className="sr-only"
          onChange={(e) => setPicked({ file: e.target.files?.[0] ?? null, for: state })}
          accept=".pdf,.docx,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        />
      </label>
      {tooBig && <p role="alert" className="mt-2 text-sm text-red-700">El archivo pesa más de 10 MB.</p>}
      <button disabled={pending || !file || tooBig} className="mt-4 rounded-full bg-ink px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
        {pending ? "Subiendo…" : "Subir"}
      </button>
      {state.error && <p role="alert" className="mt-3 text-sm text-red-700">{state.error}</p>}
      {state.ok && !pending && <p role="status" className="mt-3 text-sm text-emerald-700">{state.ok}</p>}
    </form>
  );
}
