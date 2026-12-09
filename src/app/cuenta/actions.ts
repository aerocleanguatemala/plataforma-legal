"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";
import { z } from "zod";
import { auth } from "@/lib/auth";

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
  try {
    await auth.api.signUpEmail({
      body: { name: parsed.data.name, email: parsed.data.email, password: parsed.data.password },
      headers: await headers(),
    });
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
  try {
    await auth.api.signInEmail({ body: { email, password }, headers: await headers() });
  } catch (e) {
    if (e instanceof APIError) return { error: "Correo o contraseña incorrectos.", email };
    throw e;
  }
  redirect(safeNext(fd.get("next")));
}

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}
