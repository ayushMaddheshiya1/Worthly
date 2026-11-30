import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/auth/jwt";
import { SESSION_COOKIE_NAME } from "@/lib/auth/constants";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isAdminLoginRoute = pathname === "/admin/login";
  const isAdminRoute = pathname.startsWith("/admin");
  const isDashboardRoute = pathname.startsWith("/dashboard");

  if (!isAdminRoute && !isDashboardRoute) {
    return NextResponse.next();
  }

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;

  // Allow /admin/login without authentication; redirect already-authenticated admins to /admin
  if (isAdminLoginRoute) {
    if (token) {
      const session = await verifySessionToken(token);
      if (session && session.role === "admin") {
        return NextResponse.redirect(new URL("/admin", req.url));
      }
    }
    return NextResponse.next();
  }

  if (!token) {
    const loginPath = isAdminRoute ? "/admin/login" : "/login";
    const loginUrl = new URL(loginPath, req.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const session = await verifySessionToken(token);

  if (!session) {
    const loginPath = isAdminRoute ? "/admin/login" : "/login";
    const loginUrl = new URL(loginPath, req.url);
    loginUrl.searchParams.set("redirect", pathname);
    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete(SESSION_COOKIE_NAME);
    return response;
  }

  if (isAdminRoute && session.role !== "admin") {
    // Non-admin attempting to access admin route
    return NextResponse.redirect(new URL("/", req.url));
  }

  if (isAdminRoute) {
    const rawAllowlist = process.env.ADMIN_ALLOWED_EMAILS || "";
    const allowedEmails = rawAllowlist
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter((e) => e.length > 0 && e.includes("@"));
    if (
      (allowedEmails.length > 0 ||
        process.env.ADMIN_STRICT_ALLOWLIST === "true") &&
      !allowedEmails.includes(session.email.toLowerCase())
    ) {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*"],
};
