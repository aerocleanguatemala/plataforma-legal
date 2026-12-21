"use server";

import { refresh } from "next/cache";
import { requireUser } from "@/lib/session";
import { getOpenSubscriptionForUser } from "@/lib/subscriptions/data";
import { requestCancellation, undoCancellation } from "@/lib/subscriptions/cancel";

import type { FormState } from "@/components/action-form";

/** El cliente cancela su plan desde "Mi plan", después de ver la fecha de fin en la confirmación. */
export async function cancelMyPlan(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("/portal/plan");
  const v = await getOpenSubscriptionForUser(user.id);
  if (!v || v.sub.id !== fd.get("id")) return { error: "No encontramos tu plan." };
  if (fd.get("confirmo") !== "si") return { error: "Marca la casilla para confirmar." };
  const r = await requestCancellation(v.sub.id, `cliente:${user.id}`);
  if ("error" in r) return { error: r.error };
  refresh();
  return { ok: r.plan.kind === "revision" ? "Recibimos tu solicitud. Te escribiremos con el detalle." : "Listo. Te mandamos un correo con la fecha de fin." };
}

export async function keepMyPlan(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("/portal/plan");
  const v = await getOpenSubscriptionForUser(user.id);
  if (!v || v.sub.id !== fd.get("id")) return { error: "No encontramos tu plan." };
  const r = await undoCancellation(v.sub.id, `cliente:${user.id}`);
  if ("error" in r) return { error: r.error };
  refresh();
  return { ok: "Tu plan sigue activo." };
}
