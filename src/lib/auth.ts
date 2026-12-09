import { BRAND } from "@/lib/brand";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { admin, twoFactor } from "better-auth/plugins";
import { db } from "@/db";
import * as schema from "@/db/schema";

/**
 * Autenticación con correo y contraseña.
 * Roles: "user" (cliente), "abogado", "admin".
 * El personal de la firma (admin, abogado) debe activar verificación en dos pasos (TOTP) para entrar al panel;
 * eso se exige en src/lib/staff.ts.
 * Recuperación de contraseña: el enlace va por correo (sendPrivate) y la bandeja guarda una copia sin el token.
 * Pendiente: verificación de correo.
 */
export const auth = betterAuth({
  appName: BRAND,
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 10,
    maxPasswordLength: 128,
    autoSignIn: true,
    resetPasswordTokenExpiresIn: 60 * 60,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, token }) => {
      const { templates } = await import("@/lib/email/templates");
      const { sendPrivate } = await import("@/lib/email/send");
      const msg = templates.recuperar({ name: user.name, token });
      const redacted = templates.recuperar({ name: user.name, token: "[oculto]" });
      await sendPrivate({ ...msg, kind: "recuperar", to: user.email }, redacted);
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 días
    updateAge: 60 * 60 * 24,
  },
  rateLimit: { enabled: true, window: 60, max: 30 },
  advanced: { useSecureCookies: process.env.NODE_ENV === "production" },
  plugins: [
    admin({ defaultRole: "user", adminRoles: ["admin"] }),
    twoFactor({ issuer: BRAND, backupCodeOptions: { amount: 8 } }),
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
