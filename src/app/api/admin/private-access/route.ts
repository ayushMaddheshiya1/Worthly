import { NextResponse } from "next/server";
import {
  requireAdmin,
  getAllowedAdminEmails,
  isStrictAllowlistActive,
  isEmailAllowedForAdmin,
} from "@/lib/auth/admin-guard";
import { getUsersCollection } from "@/lib/db/collections";
import { parseJsonBody } from "@/lib/auth/session";

export async function GET() {
  const auth = await requireAdmin("admins.view");
  if (!auth.ok) return auth.response;

  try {
    const allowedEmails = getAllowedAdminEmails();
    const strictMode = isStrictAllowlistActive();

    const usersCol = await getUsersCollection();
    const adminDocs = await usersCol
      .find({ role: "admin" }, { projection: { passwordHash: 0 } })
      .sort({ createdAt: -1 })
      .toArray();

    const admins = adminDocs.map((u) => ({
      _id: u._id!.toString(),
      name: u.name,
      email: u.email,
      adminRole: u.adminRole || "super_admin",
      isAdminActive: u.isAdminActive !== false,
      envPermitted: isEmailAllowedForAdmin(u.email),
    }));

    const adminEmailSet = new Set(admins.map((a) => a.email.toLowerCase()));
    const allowlistEntries = allowedEmails.map((email) => ({
      email,
      isRegisteredAdmin: adminEmailSet.has(email),
    }));

    return NextResponse.json({
      success: true,
      strictMode,
      strictEnvFlag: process.env.ADMIN_STRICT_ALLOWLIST === "true",
      allowedEmails: allowlistEntries,
      admins,
      currentAdminEmail: auth.context.user.email,
    });
  } catch (err) {
    console.error("[GET /api/admin/private-access Error]:", err);
    return NextResponse.json(
      { success: false, error: "Failed to load private access settings." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin("admins.view");
  if (!auth.ok) return auth.response;

  try {
    const body = await parseJsonBody(req);
    const email =
      body && typeof body === "object" && "email" in body
        ? String((body as { email: unknown }).email || "")
            .trim()
            .toLowerCase()
        : "";

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const envPermitted = isEmailAllowedForAdmin(email);
    const usersCol = await getUsersCollection();
    const dbUser = await usersCol.findOne(
      { email },
      { projection: { role: 1, adminRole: 1, isAdminActive: 1 } }
    );

    return NextResponse.json({
      success: true,
      email,
      envPermitted,
      strictMode: isStrictAllowlistActive(),
      hasAdminAccount: Boolean(dbUser && dbUser.role === "admin"),
      isAdminActive: dbUser ? dbUser.isAdminActive !== false : false,
      adminRole: dbUser?.adminRole || null,
    });
  } catch (err) {
    console.error("[POST /api/admin/private-access Error]:", err);
    return NextResponse.json(
      { success: false, error: "Failed to test email access." },
      { status: 500 }
    );
  }
}
