import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/admin-guard";
import { getUsersCollection } from "@/lib/db/collections";
import { createAdminSchema } from "@/lib/validations/auth";
import { hashPassword } from "@/lib/auth/password";
import { parseJsonBody } from "@/lib/auth/session";
import type { AdminUserDTO } from "@/types/admin";

export async function GET() {
  const auth = await requireAdmin("admins.view");
  if (!auth.ok) return auth.response;

  try {
    const users = await getUsersCollection();
    const adminDocs = await users
      .find(
        { role: "admin" },
        { projection: { passwordHash: 0 } }
      )
      .sort({ createdAt: -1 })
      .toArray();

    const admins: AdminUserDTO[] = adminDocs.map((u) => ({
      _id: u._id!.toString(),
      name: u.name,
      email: u.email,
      adminRole: u.adminRole || "super_admin",
      isAdminActive: u.isAdminActive !== false,
      lastAdminLogin: u.lastAdminLogin ? u.lastAdminLogin.toISOString() : null,
      createdAt: u.createdAt.toISOString(),
    }));

    return NextResponse.json({ success: true, admins });
  } catch (err) {
    console.error("[GET /api/admin/users Error]:", err);
    return NextResponse.json(
      { success: false, error: "Failed to load admin users." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin("admins.manage");
  if (!auth.ok) return auth.response;

  try {
    const body = await parseJsonBody(req);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const parsed = createAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation error",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, email, password, adminRole } = parsed.data;
    const users = await getUsersCollection();

    const existing = await users.findOne({ email });
    if (existing) {
      return NextResponse.json(
        {
          success: false,
          error: "An account with this email already exists.",
        },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const now = new Date();

    const result = await users.insertOne({
      name,
      email,
      passwordHash,
      role: "admin",
      adminRole,
      isAdminActive: true,
      lastAdminLogin: null,
      isEmailVerified: true,
      provider: "credentials",
      image: null,
      bio: null,
      createdAt: now,
      updatedAt: now,
    });

    const created: AdminUserDTO = {
      _id: result.insertedId.toString(),
      name,
      email,
      adminRole,
      isAdminActive: true,
      lastAdminLogin: null,
      createdAt: now.toISOString(),
    };

    return NextResponse.json(
      { success: true, admin: created },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/admin/users Error]:", err);
    return NextResponse.json(
      { success: false, error: "Failed to create admin account." },
      { status: 500 }
    );
  }
}
