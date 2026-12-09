import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/**
 * Filtro rápido del panel: sin cookie de sesión se envía a ingresar.
 * No es la verificación real (la cookie podría ser inválida): cada página, acción y ruta
 * del panel valida sesión, rol y verificación en dos pasos con requireStaff().
 */
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    const url = new URL("/ingresar", request.url);
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
