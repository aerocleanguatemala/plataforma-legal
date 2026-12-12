import { eq } from "drizzle-orm";
import { db, documents } from "@/db";
import { getStaff } from "@/lib/staff";
import { canAccessRequest } from "@/lib/access";
import { getFile } from "@/lib/storage";
import { downloadResponse } from "@/lib/download";

/** Descarga para la firma: exige sesión de personal con verificación en dos pasos. */
export async function GET(_req: Request, ctx: RouteContext<"/admin/documentos/[id]">) {
  const staff = await getStaff();
  if (!staff) return new Response("No autorizado", { status: 401 });
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response("No encontrado", { status: 404 });
  const [doc] = await db.select().from(documents).where(eq(documents.id, id)).limit(1);
  if (!doc || !(await canAccessRequest(staff, doc.requestId))) return new Response("No encontrado", { status: 404 });
  return downloadResponse(doc, await getFile(doc.storageKey));
}
