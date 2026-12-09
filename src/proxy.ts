import { NextResponse, type NextRequest } from "next/server";
import { checkAdminAuth } from "@/lib/admin-auth";

export function proxy(request: NextRequest) {
  if (!checkAdminAuth(request.headers.get("authorization"))) {
    return new NextResponse("Acceso restringido", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="Panel interno", charset="UTF-8"' },
    });
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
