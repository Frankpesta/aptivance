import { NextResponse, type NextRequest } from "next/server";
import { withNext } from "@/lib/next-path";
import { SESSION_COOKIE } from "@/lib/session-cookie";

/**
 * Sends signed-out visitors to sign in. A convenience only: it sees that a cookie exists,
 * not that it is good. Real access checks are the guards in Convex.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  const { pathname, search } = request.nextUrl;
  return NextResponse.redirect(new URL(withNext("/sign-in", pathname + search), request.url));
}

export const config = { matcher: ["/learn/:path*", "/admin/:path*"] };
