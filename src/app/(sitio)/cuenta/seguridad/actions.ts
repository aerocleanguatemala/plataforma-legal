"use server";

import { headers } from "next/headers";
import { APIError } from "better-auth/api";
import QRCode from "qrcode";
import { auth } from "@/lib/auth";
import { requireUser } from "@/lib/session";

export type SetupState =
  | { step: "password"; error?: string }
  | { step: "code"; qrSvg: string; secret: string; backupCodes: string[]; error?: string }
  | { step: "done"; redirectTo: string };

function safeNext(v: FormDataEntryValue | null) {
  const s = typeof v === "string" ? v : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : "/portal";
}

/** Paso 1: con la contraseña, genera el secreto TOTP y los códigos de respaldo. */
export async function startSetup(prev: SetupState, fd: FormData): Promise<SetupState> {
  await requireUser("/cuenta/seguridad");
  if (prev.step === "code" && fd.get("intent") === "confirm") return confirmSetup(prev, fd);

  const password = String(fd.get("password") ?? "");
  if (!password) return { step: "password", error: "Escribe tu contraseña." };
  let res: Awaited<ReturnType<typeof auth.api.enableTwoFactor>>;
  try {
    res = await auth.api.enableTwoFactor({ body: { password, method: "totp" }, headers: await headers() });
  } catch (e) {
    if (e instanceof APIError) return { step: "password", error: "Contraseña incorrecta." };
    throw e;
  }
  if (res.method !== "totp") throw new Error("Se esperaba configuración TOTP");
  const qrSvg = await QRCode.toString(res.totpURI, { type: "svg", margin: 1, errorCorrectionLevel: "M" });
  const secret = new URL(res.totpURI).searchParams.get("secret") ?? "";
  return { step: "code", qrSvg, secret, backupCodes: res.backupCodes };
}

/** Paso 2: el primer código correcto confirma que la app quedó bien configurada. */
async function confirmSetup(prev: Extract<SetupState, { step: "code" }>, fd: FormData): Promise<SetupState> {
  // Tras cambiar la seguridad de la sesión se navega con recarga completa (ver componente),
  // para que el enrutador del navegador no reutilice páginas guardadas con la sesión anterior.
  const code = String(fd.get("code") ?? "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(code)) return { ...prev, error: "El código tiene 6 dígitos." };
  try {
    await auth.api.verifyTOTP({ body: { code }, headers: await headers() });
  } catch (e) {
    if (e instanceof APIError) return { ...prev, error: "Código incorrecto. Revisa la hora de tu teléfono e intenta con el siguiente código." };
    throw e;
  }
  return { step: "done", redirectTo: safeNext(fd.get("next")) };
}
