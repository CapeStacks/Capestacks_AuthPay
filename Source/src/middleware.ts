import { NextRequest, NextResponse } from "next/server";

/**
 * Page-level admin auth placeholder.
 *
 * TODO: Replace with a real auth provider. For now any request to /admin must
 * carry a `cs_admin_token` cookie matching ADMIN_API_TOKEN. In development,
 * if no token is configured, access is allowed so the UI is usable.
 *
 * API routes enforce their own auth via `requireAuth` (see src/lib/auth.ts),
 * so they are intentionally excluded here.
 */
export function middleware(req: NextRequest) {
  const expected = process.env.ADMIN_API_TOKEN;
  if (!expected) return NextResponse.next();

  const cookieToken = req.cookies.get("cs_admin_token")?.value;
  if (cookieToken === expected) return NextResponse.next();

  const loginUrl = new URL("/login", req.url);
  loginUrl.searchParams.set("next", req.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  // Protect admin pages only. API auth is handled per-route.
  matcher: ["/admin/:path*"],
};
