import { NextResponse } from "next/server";
import { clearSessionCookie, getCurrentSession } from "@/lib/auth/session";
import { getClientIp, logAdminActivity } from "@/lib/auth/admin-guard";

export async function POST(req: Request) {
  const session = await getCurrentSession();
  const ip = getClientIp(req);
  const userAgent = req.headers.get("user-agent") || "unknown";

  if (session && session.role === "admin") {
    await logAdminActivity({
      userId: session.userId,
      email: session.email,
      adminRole: session.adminRole || null,
      ip,
      userAgent,
      action: "logout",
    });
  }

  const response = NextResponse.json({
    success: true,
    message: "Admin signed out successfully.",
  });
  clearSessionCookie(response);
  return response;
}
