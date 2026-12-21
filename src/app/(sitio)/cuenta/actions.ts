"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { acceptedLegal, recordAcceptance } from "@/lib/legal/acceptance";

export type AuthState = { error?: string; email?: string; name?: string };

function safeNext(v: FormDataEntryValue | null) {
  const s = typeof v === "string" ? v : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : "/portal";
}

const signUpSchema = z
  .object({
    name: z.string().trim().min(3, "Escribe tu nombre completo").max(120),
    email: z.string().trim().toLowerCase().email("Correo inválido").max(200),
    password: z.string().min(10, "La contraseña debe tener al menos 10 caracteres").max(128),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { message: "Las contraseñas no coinciden", path: ["confirm"] });

export async function signUp(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const parsed = signUpSchema.safeParse(Object.fromEntries(fd));
  const keep = { email: String(fd.get("email") ?? ""), name: String(fd.get("name") ?? "") };
  if (!parsed.success) return { error: parsed.error.issues[0].message, ...keep };
  if (!acceptedLegal(fd)) return { error: "Para crear tu cuenta acepta los Términos y condiciones y la Política de privacidad.", ...keep };
  try {
    const res = await auth.api.signUpEmail({
      body: { name: parsed.data.name, email: parsed.data.email, password: parsed.data.password },
      headers: await headers(),
    });
    await recordAcceptance({ context: "registro", userId: res.user.id, email: parsed.data.email });
  } catch (e) {
    if (e instanceof APIError) {
      return { error: "No pudimos crear la cuenta. Si ya tienes una, ingresa con tu correo.", ...keep };
    }
    throw e;
  }
  redirect(safeNext(fd.get("next")));
}

export async function signIn(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { error: "Escribe tu correo y contraseña.", email };
  let needsCode = false;
  try {
    const res = await auth.api.signInEmail({ body: { email, password }, headers: await headers() });
    needsCode = "twoFactorRedirect" in res && !!res.twoFactorRedirect;
  } catch (e) {
    if (e instanceof APIError) return { error: "Correo o contraseña incorrectos.", email };
    throw e;
  }
  const next = safeNext(fd.get("next"));
  // Cuentas con verificación en dos pasos: falta el código de la app autenticadora.
  if (needsCode) redirect(`/ingresar/verificar?next=${encodeURIComponent(next)}`);
  redirect(next);
}

export type CodeState = { error?: string; redirectTo?: string };

/** Segundo paso del ingreso: código de 6 dígitos de la app o un código de respaldo. */
export async function verifySecondFactor(_prev: CodeState, fd: FormData): Promise<CodeState> {
  const raw = String(fd.get("code") ?? "").trim();
  const isBackup = fd.get("mode") === "respaldo";
  const code = isBackup ? raw : raw.replace(/\s/g, "");
  if (isBackup ? code.length < 6 : !/^\d{6}$/.test(code)) {
    return { error: isBackup ? "Escribe uno de tus códigos de respaldo." : "El código tiene 6 dígitos." };
  }
  try {
    if (isBackup) await auth.api.verifyBackupCode({ body: { code }, headers: await headers() });
    else await auth.api.verifyTOTP({ body: { code }, headers: await headers() });
  } catch (e) {
    if (e instanceof APIError) {
      return { error: "Código incorrecto o vencido. Si pasaron más de 10 minutos, vuelve a ingresar tu contraseña." };
    }
    throw e;
  }
  // Recarga completa en el navegador: la sesión acaba de crearse.
  return { redirectTo: safeNext(fd.get("next")) };
}

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}
