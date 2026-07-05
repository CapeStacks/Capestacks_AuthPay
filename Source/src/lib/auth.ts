import { NextRequest, NextResponse } from "next/server";

/**
 * Basic admin authentication placeholder.
 *
 * TODO: Replace with a real auth provider (e.g. NextAuth, Clerk, Auth0).
 * For now we accept a shared bearer token from the ADMIN_API_TOKEN env var.
 *
 * This guards API route handlers. Page-level protection is handled by the
 * Next.js middleware (see `src/middleware.ts`).
 */
export function isAuthorized(req: NextRequest | Request): boolean {
  const expected = process.env.ADMIN_API_TOKEN;

  // If no token is configured we fail closed in production but allow access in
  // development so the app is usable out of the box.
  if (!expected) return process.env.NODE_ENV !== "production";

  const header = req.headers.get("authorization") ?? "";
  const token = header.replace(/^Bearer\s+/i, "").trim();

  // Also accept a cookie so the browser-based admin UI works after "login".
  const cookie = req.headers.get("cookie") ?? "";
  const cookieToken = /(?:^|;\s*)cs_admin_token=([^;]+)/.exec(cookie)?.[1];

  return token === expected || cookieToken === expected;
}

/** Wrap an API handler so it returns 401 unless the request is authorized. */
export function requireAuth(
  handler: (req: NextRequest, ctx: any) => Promise<Response> | Response
) {
  return async (req: NextRequest, ctx: any) => {
    if (!isAuthorized(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return handler(req, ctx);
  };
}
