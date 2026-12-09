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
 * Pendiente: verificación de correo y recuperación de contraseña (requieren proveedor de correo).
 */
export const auth = betterAuth({
  appName: "Nueva Firma",
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 10,
    maxPasswordLength: 128,
    autoSignIn: true,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 días
    updateAge: 60 * 60 * 24,
  },
  rateLimit: { enabled: true, window: 60, max: 30 },
  advanced: { useSecureCookies: process.env.NODE_ENV === "production" },
  plugins: [
    admin({ defaultRole: "user", adminRoles: ["admin"] }),
    twoFactor({ issuer: "Plataforma legal", backupCodeOptions: { amount: 8 } }),
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
