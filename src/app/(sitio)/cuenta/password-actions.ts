"use server";

import { headers } from "next/headers";
import { APIError } from "better-auth/api";
import { z } from "zod";
import { auth } from "@/lib/auth";

export type PwState = { error?: string; ok?: boolean; email?: string };

const newPassword = z
  .object({
    password: z.string().min(10, "La contraseña debe tener al menos 10 caracteres").max(128),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { message: "Las contraseñas no coinciden", path: ["confirm"] });

/** Pide el enlace. Siempre responde lo mismo, exista o no la cuenta, para no revelar qué correos están registrados. */
export async function requestReset(_prev: PwState, fd: FormData): Promise<PwState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  if (!z.string().email().max(200).safeParse(email).success) return { error: "Escribe un correo válido.", email };
  try {
    await auth.api.requestPasswordReset({ body: { email, redirectTo: "/restablecer" }, headers: await headers() });
  } catch (e) {
    if (!(e instanceof APIError)) throw e;
    if (e.status === "TOO_MANY_REQUESTS") return { error: "Demasiados intentos. Espera un minuto y vuelve a probar.", email };
  }
  return { ok: true, email };
}

export async function resetPassword(_prev: PwState, fd: FormData): Promise<PwState> {
  const token = String(fd.get("token") ?? "");
  const parsed = newPassword.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (!token) return { error: "El enlace no es válido. Pide uno nuevo." };
  try {
    await auth.api.resetPassword({ body: { token, newPassword: parsed.data.password }, headers: await headers() });
  } catch (e) {
    if (e instanceof APIError) return { error: "El enlace venció o ya se usó. Pide uno nuevo." };
    throw e;
  }
  return { ok: true };
}

export async function changePassword(_prev: PwState, fd: FormData): Promise<PwState> {
  const current = String(fd.get("current") ?? "");
  const parsed = newPassword.safeParse(Object.fromEntries(fd));
  if (!current) return { error: "Escribe tu contraseña actual." };
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  try {
    await auth.api.changePassword({
      body: { currentPassword: current, newPassword: parsed.data.password, revokeOtherSessions: true },
      headers: await headers(),
    });
  } catch (e) {
    if (e instanceof APIError) return { error: "La contraseña actual no es correcta." };
    throw e;
  }
  return { ok: true };
}
