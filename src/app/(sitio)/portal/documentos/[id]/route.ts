import { and, eq } from "drizzle-orm";
import { db, documents, serviceRequests } from "@/db";
import { getSession } from "@/lib/session";
import { getFile } from "@/lib/storage";
import { downloadResponse } from "@/lib/download";

/** Descarga para el cliente: solo documentos de sus propias solicitudes. */
export async function GET(_req: Request, ctx: RouteContext<"/portal/documentos/[id]">) {
  const session = await getSession();
  if (!session) return new Response("No autorizado", { status: 401 });
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response("No encontrado", { status: 404 });

  const [doc] = await db
    .select({ d: documents })
    .from(documents)
    .innerJoin(serviceRequests, eq(documents.requestId, serviceRequests.id))
    .where(and(eq(documents.id, id), eq(serviceRequests.userId, session.user.id), eq(documents.visibleToClient, true)))
    .limit(1);
  if (!doc) return new Response("No encontrado", { status: 404 });

  return downloadResponse(doc.d, await getFile(doc.d.storageKey));
}
