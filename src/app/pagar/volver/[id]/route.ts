import { NextResponse, type NextRequest } from "next/server";
import { confirmPayment, destinationAfterPayment } from "@/lib/payments";
import { getSession } from "@/lib/session";
import { siteUrl } from "@/lib/site-url";

/**
 * La pasarela regresa aquí al terminar. Se consulta el estado real del pago (nunca se confía en la URL)
 * y se lleva al cliente a su solicitud o a su plan.
 */
export async function GET(_req: NextRequest, ctx: RouteContext<"/pagar/volver/[id]">) {
  const { id } = await ctx.params;
  const base = siteUrl();
  if (!/^[0-9a-f-]{36}$/.test(id)) return NextResponse.redirect(`${base}/`);
  let p = null;
  try {
    p = await confirmPayment(id);
  } catch (e) {
    console.error("confirmPayment", e);
  }
  if (!p) return NextResponse.redirect(`${base}/portal`);
  const session = await getSession();
  return NextResponse.redirect(`${base}${await destinationAfterPayment(p, session?.user.id ?? null)}`);
}
