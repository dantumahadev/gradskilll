import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("session-token")?.value;
  const { pathname } = request.nextUrl;

  // Define public paths
  const isPublicPath =
    pathname === "/" ||
    pathname.startsWith("/sign-in") ||
    pathname.startsWith("/sign-up") ||
    pathname.startsWith("/api/webhooks/stripe") ||
    pathname.startsWith("/events/");

  if (!isPublicPath && !token) {
    // Redirect to sign-in page if trying to access a protected page
    const loginUrl = new URL("/sign-in", request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (token && (pathname.startsWith("/sign-in") || pathname.startsWith("/sign-up"))) {
    // Redirect to dashboard if logged in and trying to access auth pages
    const dashboardUrl = new URL("/dashboard", request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Protect dashboard and API routes (except webhooks)
    "/((?!_next/static|_next/image|favicon.ico|api/webhooks/stripe).*)",
  ],
};
