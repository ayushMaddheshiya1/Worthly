import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/admin-guard";
import { getAdminLoginLogsCollection } from "@/lib/db/collections";

export async function GET() {
  const auth = await requireAdmin("login_logs.view");
  if (!auth.ok) return auth.response;

  try {
    const logsCol = await getAdminLoginLogsCollection();
    const docs = await logsCol
      .find({})
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();

    const logs = docs.map((d) => ({
      _id: d._id?.toString() || "",
      userId: d.userId,
      email: d.email,
      adminRole: d.adminRole,
      ip: d.ip,
      userAgent: d.userAgent,
      action: d.action,
      failReason: d.failReason || null,
      createdAt: d.createdAt.toISOString(),
    }));

    return NextResponse.json({ success: true, logs });
  } catch (err) {
    console.error("[GET /api/admin/login-logs Error]:", err);
    return NextResponse.json(
      { success: false, error: "Failed to load admin login logs." },
      { status: 500 }
    );
  }
}
