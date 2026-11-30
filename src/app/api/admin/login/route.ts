import { NextResponse } from "next/server";
import { adminLoginSchema } from "@/lib/validations/auth";
import { getUsersCollection } from "@/lib/db/collections";
import { verifyPassword } from "@/lib/auth/password";
import { signSessionToken } from "@/lib/auth/jwt";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  getSessionCookieOptions,
} from "@/lib/auth/constants";
import { handleAuthRouteError, parseJsonBody } from "@/lib/auth/session";
import {
  checkAdminLoginRateLimit,
  clearAdminLoginRateLimit,
  getClientIp,
  isEmailAllowedForAdmin,
  isExplicitlyInEnvAllowlist,
  logAdminActivity,
  recordFailedAdminLogin,
} from "@/lib/auth/admin-guard";
import type { SafeUser } from "@/types/user";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const userAgent = req.headers.get("user-agent") || "unknown";

  try {
    // 1. Rate limit check by IP
    const rateCheck = checkAdminLoginRateLimit(`admin-login:${ip}`);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many failed login attempts. Please try again in ${Math.ceil(
            (rateCheck.retryAfterSeconds || 900) / 60
          )} minutes.`,
          retryAfterSeconds: rateCheck.retryAfterSeconds,
        },
        { status: 429 }
      );
    }

    const body = await parseJsonBody(req);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Please enter a valid email and password.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { email, password, rememberMe = true } = parsed.data;
    const users = await getUsersCollection();
    const user = await users.findOne({ email });

    if (!user || !user.passwordHash) {
      const fail = recordFailedAdminLogin(`admin-login:${ip}`);
      await logAdminActivity({
        userId: "unknown",
        email,
        adminRole: null,
        ip,
        userAgent,
        action: "failed",
        failReason: "Invalid credentials",
      });
      return NextResponse.json(
        {
          success: false,
          error: fail.locked
            ? "Too many failed attempts. Account login temporarily locked for 15 minutes."
            : "Invalid administrator email or password.",
        },
        { status: fail.locked ? 429 : 401 }
      );
    }

    const isMatch = await verifyPassword(password, user.passwordHash);
    if (!isMatch) {
      const fail = recordFailedAdminLogin(`admin-login:${ip}`);
      await logAdminActivity({
        userId: user._id!.toString(),
        email,
        adminRole: user.adminRole || null,
        ip,
        userAgent,
        action: "failed",
        failReason: "Incorrect password",
      });
      return NextResponse.json(
        {
          success: false,
          error: fail.locked
            ? "Too many failed attempts. Account login temporarily locked for 15 minutes."
            : "Invalid administrator email or password.",
        },
        { status: fail.locked ? 429 : 401 }
      );
    }

    // 2. Verify administrator role (or explicit .env.local allowlist permission)
    const envGranted = isExplicitlyInEnvAllowlist(user.email);
    if (user.role !== "admin" && !envGranted) {
      await logAdminActivity({
        userId: user._id!.toString(),
        email,
        adminRole: null,
        ip,
        userAgent,
        action: "failed",
        failReason: "Non-admin user attempted admin login",
      });
      return NextResponse.json(
        {
          success: false,
          error: "Access denied. This account does not have administrator privileges.",
        },
        { status: 403 }
      );
    }

    // 3. Verify active admin status
    if (user.isAdminActive === false) {
      await logAdminActivity({
        userId: user._id!.toString(),
        email,
        adminRole: user.adminRole || null,
        ip,
        userAgent,
        action: "failed",
        failReason: "Deactivated admin account",
      });
      return NextResponse.json(
        {
          success: false,
          error: "Your administrator account has been deactivated. Contact a Super Admin.",
        },
        { status: 403 }
      );
    }

    // 4. Verify .env.local Gmail/email allowlist
    if (!isEmailAllowedForAdmin(user.email)) {
      await logAdminActivity({
        userId: user._id!.toString(),
        email,
        adminRole: user.adminRole || null,
        ip,
        userAgent,
        action: "failed",
        failReason: "Email not in ADMIN_ALLOWED_EMAILS (.env)",
      });
      return NextResponse.json(
        {
          success: false,
          error:
            "Private Admin Access: Your email is not authorized in the server .env allowlist.",
        },
        { status: 403 }
      );
    }

    // Default legacy admins without adminRole to super_admin
    const effectiveAdminRole = user.adminRole || "super_admin";
    const userId = user._id!.toString();

    // Update lastAdminLogin & ensure adminRole is persisted
    await users.updateOne(
      { _id: user._id },
      {
        $set: {
          adminRole: effectiveAdminRole,
          isAdminActive: true,
          lastAdminLogin: new Date(),
          updatedAt: new Date(),
        },
      }
    );

    clearAdminLoginRateLimit(`admin-login:${ip}`);

    await logAdminActivity({
      userId,
      email: user.email,
      adminRole: effectiveAdminRole,
      ip,
      userAgent,
      action: "login",
    });

    const token = await signSessionToken({
      userId,
      email: user.email,
      name: user.name,
      role: "admin",
      adminRole: effectiveAdminRole,
      image: user.image || null,
    });

    const safeUser: SafeUser = {
      _id: userId,
      name: user.name,
      email: user.email,
      role: "admin",
      adminRole: effectiveAdminRole,
      image: user.image || null,
      bio: user.bio || null,
      createdAt: user.createdAt,
    };

    const response = NextResponse.json({
      success: true,
      message: "Admin signed in successfully.",
      user: safeUser,
    });

    const maxAge = rememberMe ? SESSION_MAX_AGE_SECONDS : 60 * 60 * 24; // 30d or 24h
    response.cookies.set(
      SESSION_COOKIE_NAME,
      token,
      getSessionCookieOptions(maxAge)
    );

    return response;
  } catch (err: unknown) {
    return handleAuthRouteError(err, "Admin authentication failed. Please try again.");
  }
}
