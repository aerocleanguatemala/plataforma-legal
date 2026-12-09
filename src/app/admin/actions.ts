"use server";

import { headers } from "next/headers";
import { refresh } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, serviceRequests, requestEvents } from "@/db";
import { checkAdminAuth } from "@/lib/admin-auth";
import { STATUSES } from "@/lib/requests/status";

const schema = z.object({ id: z.uuid(), status: z.enum(STATUSES) });

export async function changeStatus(formData: FormData) {
  // Las Server Actions son endpoints públicos: se verifica el acceso aquí también.
  const user = checkAdminAuth((await headers()).get("authorization"));
  if (!user) throw new Error("No autorizado");

  const { id, status } = schema.parse({ id: formData.get("id"), status: formData.get("status") });
  await db.transaction(async (tx) => {
    const [prev] = await tx.select({ status: serviceRequests.status }).from(serviceRequests).where(eq(serviceRequests.id, id));
    if (!prev || prev.status === status) return;
    await tx.update(serviceRequests).set({ status, updatedAt: new Date() }).where(eq(serviceRequests.id, id));
    await tx.insert(requestEvents).values({
      requestId: id,
      type: "estado_cambiado",
      actor: `admin:${user}`,
      data: { de: prev.status, a: status },
    });
  });
  refresh();
}
