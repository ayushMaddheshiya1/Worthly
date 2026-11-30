import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/admin-guard";
import { ADMIN_ROLE_PERMISSIONS } from "@/types/admin";

export async function GET() {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) {
      return auth.response;
    }

    const { user } = auth.context;
    const permissions = ADMIN_ROLE_PERMISSIONS[user.adminRole] || [];

    return NextResponse.json({
      success: true,
      user,
      permissions,
    });
  } catch (err) {
    console.error("[Admin Me API Error]:", err);
    return NextResponse.json(
      { success: false, error: "Failed to verify admin session." },
      { status: 500 }
    );
  }
}
