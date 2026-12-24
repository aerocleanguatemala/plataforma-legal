"use server";

import { refresh } from "next/cache";
import { and, count, eq } from "drizzle-orm";
import { z } from "zod";
import { auditLog, db, session, user } from "@/db";
import type { FormState } from "@/components/action-form";
import { actorOf, requireStaffAction, STAFF_ROLES } from "@/lib/staff";

const done = (ok: string): FormState => ({ ok, nonce: Date.now() });
const schema = z.object({
  email: z.string().trim().toLowerCase().email("Correo inválido"),
  role: z.enum([...STAFF_ROLES, "user"]),
});

/**
 * Da, cambia o quita acceso al panel. La persona debe haber creado su cuenta antes
 * (no hay invitaciones por correo hasta tener proveedor de envío).
 * Al cambiar el rol se cierran sus sesiones para que el cambio aplique de inmediato.
 */
export async function setRole(_prev: FormState, fd: FormData): Promise<FormState> {
  const me = await requireStaffAction({ adminOnly: true });
  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { email, role } = parsed.data;

  const [target] = await db.select({ id: user.id, name: user.name, role: user.role }).from(user).where(eq(user.email, email)).limit(1);
  if (!target) return { error: "No existe una cuenta con ese correo. Pídele que la cree primero en /registro." };
  if (target.id === me.id) return { error: "No puedes cambiar tu propio acceso." };
  if ((target.role ?? "user") === role) return { error: "Ya tiene ese acceso." };
  if (target.role === "admin" && role !== "admin") {
    const [{ n }] = await db.select({ n: count() }).from(user).where(eq(user.role, "admin"));
    if (n <= 1) return { error: "Debe quedar al menos un administrador." };
  }

  await db.transaction(async (tx) => {
    await tx.update(user).set({ role }).where(and(eq(user.id, target.id)));
    await tx.delete(session).where(eq(session.userId, target.id));
    await tx.insert(auditLog).values({
      entity: "user",
      entityId: target.id,
      action: "rol_cambiado",
      actor: actorOf(me),
      data: { correo: email, de: target.role ?? "user", a: role },
    });
  });
  refresh();
  return done(role === "user" ? `${target.name} ya no tiene acceso al panel.` : `${target.name} ahora tiene acceso.`);
}
