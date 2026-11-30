import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireAdmin } from "@/lib/auth/admin-guard";
import { getUsersCollection } from "@/lib/db/collections";
import { updateAdminSchema } from "@/lib/validations/auth";
import { parseJsonBody } from "@/lib/auth/session";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin("admins.manage");
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid admin ID." },
        { status: 400 }
      );
    }

    const body = await parseJsonBody(req);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const parsed = updateAdminSchema.safeParse(body);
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

    // Prevent self-deactivation or self-demotion from super_admin
    if (id === auth.context.user._id) {
      if (parsed.data.isAdminActive === false) {
        return NextResponse.json(
          { success: false, error: "You cannot deactivate your own account." },
          { status: 400 }
        );
      }
      if (parsed.data.adminRole && parsed.data.adminRole !== "super_admin") {
        return NextResponse.json(
          { success: false, error: "You cannot downgrade your own Super Admin role." },
          { status: 400 }
        );
      }
    }

    const users = await getUsersCollection();
    const updateFields: Record<string, unknown> = { updatedAt: new Date() };
    if (parsed.data.adminRole !== undefined) {
      updateFields.adminRole = parsed.data.adminRole;
    }
    if (parsed.data.isAdminActive !== undefined) {
      updateFields.isAdminActive = parsed.data.isAdminActive;
    }
    if (parsed.data.name !== undefined) {
      updateFields.name = parsed.data.name;
    }

    const updated = await users.findOneAndUpdate(
      { _id: new ObjectId(id), role: "admin" },
      { $set: updateFields },
      { returnDocument: "after", projection: { passwordHash: 0 } }
    );

    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Administrator not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      admin: {
        _id: updated._id!.toString(),
        name: updated.name,
        email: updated.email,
        adminRole: updated.adminRole || "super_admin",
        isAdminActive: updated.isAdminActive !== false,
        lastAdminLogin: updated.lastAdminLogin
          ? updated.lastAdminLogin.toISOString()
          : null,
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (err) {
    console.error("[PATCH /api/admin/users/[id] Error]:", err);
    return NextResponse.json(
      { success: false, error: "Failed to update administrator." },
      { status: 500 }
    );
  }
}
