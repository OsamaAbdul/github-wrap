import { NextResponse, type NextRequest } from "next/server";

/**
 * Lightweight request guard (Next.js 16 "proxy" — the successor of middleware).
 *
 * It only optimises the UX of protected routes: visitors without a session
 * cookie are redirected to the landing page before any rendering happens.
 * The real security check stays server-side (`src/lib/session.ts`), so a
 * forged cookie can never reach user data.
 */

const SESSION_COOKIES = ["authjs.session-token", "__Secure-authjs.session-token"];

/** Minimal validation of a share payload segment (base64url JSON). */
function isValidShareSegment(segment: string): boolean {
  try {
    const base64 = segment.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const parsed = JSON.parse(Buffer.from(padded, "base64").toString("utf8")) as { v?: number };
    return parsed?.v === 1;
  } catch {
    return false;
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Invalid share links never reach the renderer: rewriting them to an
  // un-matched path produces the real 404 route with a 404 status.
  const shareMatch = /^\/share\/([^/]+)\/?$/.exec(pathname);
  if (shareMatch && !isValidShareSegment(decodeURIComponent(shareMatch[1]))) {
    return NextResponse.rewrite(new URL("/share-invalid-link", request.url));
  }

  const isProtected = pathname.startsWith("/wrapped") || pathname.startsWith("/dashboard");

  if (!isProtected) return NextResponse.next();

  const hasSessionCookie = SESSION_COOKIES.some((name) => request.cookies.has(name));
  if (hasSessionCookie) return NextResponse.next();

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/";
  loginUrl.search = "";
  loginUrl.searchParams.set("signin", "required");
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/wrapped/:path*", "/dashboard/:path*", "/share/:path*"],
};
