import { eq } from "drizzle-orm";
import { db, documents } from "@/db";
import { checkAdminAuth } from "@/lib/admin-auth";
import { getFile } from "@/lib/storage";
import { downloadResponse } from "@/lib/download";

/** Descarga para la firma (además del proxy, se valida aquí). */
export async function GET(req: Request, ctx: RouteContext<"/admin/documentos/[id]">) {
  if (!checkAdminAuth(req.headers.get("authorization"))) return new Response("No autorizado", { status: 401 });
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response("No encontrado", { status: 404 });
  const [doc] = await db.select().from(documents).where(eq(documents.id, id)).limit(1);
  if (!doc) return new Response("No encontrado", { status: 404 });
  return downloadResponse(doc, await getFile(doc.storageKey));
}
