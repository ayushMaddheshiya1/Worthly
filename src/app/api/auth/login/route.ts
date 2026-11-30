import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validations/auth";
import { getUsersCollection } from "@/lib/db/collections";
import { verifyPassword } from "@/lib/auth/password";
import { signSessionToken } from "@/lib/auth/jwt";
import {
  attachSessionCookie,
  handleAuthRouteError,
  parseJsonBody,
} from "@/lib/auth/session";
import { isExplicitlyInEnvAllowlist } from "@/lib/auth/admin-guard";
import type { SafeUser } from "@/types/user";

export async function POST(req: Request) {
  try {
    const body = await parseJsonBody(req);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const parsed = loginSchema.safeParse(body);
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

    const { email, password } = parsed.data;
    const users = await getUsersCollection();

    const user = await users.findOne({ email });
    if (!user || !user.passwordHash) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid email or password.",
        },
        { status: 401 }
      );
    }

    const isMatch = await verifyPassword(password, user.passwordHash);
    if (!isMatch) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid email or password.",
        },
        { status: 401 }
      );
    }

    const userId = user._id!.toString();
    const isEnvAdmin = isExplicitlyInEnvAllowlist(user.email);
    const effectiveRole = isEnvAdmin ? "admin" : user.role;
    const effectiveAdminRole = isEnvAdmin
      ? user.adminRole || "super_admin"
      : user.adminRole || null;

    const token = await signSessionToken({
      userId,
      email: user.email,
      name: user.name,
      role: effectiveRole,
      adminRole: effectiveAdminRole,
      image: user.image || null,
    });

    const safeUser: SafeUser = {
      _id: userId,
      name: user.name,
      email: user.email,
      role: effectiveRole,
      adminRole: effectiveAdminRole,
      isEnvAdmin,
      image: user.image || null,
      bio: user.bio || null,
      createdAt: user.createdAt,
    };

    const response = NextResponse.json({
      success: true,
      message: "Signed in successfully",
      user: safeUser,
    });

    attachSessionCookie(response, token);
    return response;
  } catch (err: unknown) {
    return handleAuthRouteError(err, "Authentication failed. Please try again.");
  }
}
