"use server";

import { eq, not } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { contactMessages, db } from "@/db";
import type { FormState } from "@/components/action-form";
import { requireStaffAction } from "@/lib/staff";

export async function toggleHandled(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireStaffAction({ adminOnly: true });
  const id = z.uuid().safeParse(fd.get("id"));
  if (!id.success) return { error: "Datos inválidos." };
  await db.update(contactMessages).set({ handled: not(contactMessages.handled) }).where(eq(contactMessages.id, id.data));
  refresh();
  return { ok: "Listo.", nonce: Date.now() };
}
