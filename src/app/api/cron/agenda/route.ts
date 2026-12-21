import { timingSafeEqual } from "node:crypto";
import { sendAgendaDigests } from "@/lib/email/agenda-digest";
import { finishDueCancellations } from "@/lib/subscriptions/cancel";

/**
 * Resumen diario de la agenda. Lo llama un programador de tareas (p. ej. Vercel Cron a las 7:00 de Guatemala)
 * con el encabezado Authorization: Bearer <CRON_SECRET>.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const got = req.headers.get("authorization") ?? "";
  const want = `Bearer ${secret}`;
  if (!secret || got.length !== want.length || !timingSafeEqual(Buffer.from(got), Buffer.from(want))) {
    return new Response("No autorizado", { status: 401 });
  }
  // También cierra los planes cancelados cuya fecha de fin ya pasó.
  const planesCerrados = await finishDueCancellations().catch((e) => (console.error("fin de planes", e), -1));
  return Response.json({ ...(await sendAgendaDigests()), planesCerrados });
}
