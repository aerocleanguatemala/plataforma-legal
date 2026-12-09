"use client";

import { useActionState, useRef } from "react";
import { uploadDocument, type UploadState } from "@/app/portal/solicitudes/[reference]/actions";

export function UploadForm({ reference }: { reference: string }) {
  const [state, action, pending] = useActionState<UploadState, FormData>(uploadDocument, {});
  const ref = useRef<HTMLFormElement>(null);
  return (
    <form ref={ref} action={action} className="rounded-2xl border border-dashed border-line p-5">
      <input type="hidden" name="reference" value={reference} />
      <label className="block text-sm">
        <span className="font-medium">Subir un documento</span>
        <span className="mt-0.5 block text-xs text-ink-soft">PDF, Word, JPG o PNG. Máximo 10 MB. Solo tú y la firma pueden verlo.</span>
        <input
          type="file"
          name="file"
          required
          accept=".pdf,.docx,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="mt-3 block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-ink file:px-3 file:py-2 file:text-white"
        />
      </label>
      <button disabled={pending} className="mt-4 rounded-xl bg-ink px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
        {pending ? "Subiendo…" : "Subir"}
      </button>
      {state.error && <p role="alert" className="mt-3 text-sm text-red-700">{state.error}</p>}
      {state.ok && !pending && <p className="mt-3 text-sm text-emerald-700">{state.ok}</p>}
    </form>
  );
}
