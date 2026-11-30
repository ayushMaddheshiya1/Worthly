import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getCurrentSession } from "./session";
import { getUsersCollection, getAdminLoginLogsCollection } from "@/lib/db/collections";
import { hasPermission, type AdminPermission, type AdminRole } from "@/types/admin";
import type { SafeUser } from "@/types/user";

/* ------------------------------------------------------------------ */
/*  .env.local Admin Email Allowlist (Private Admin Access)            */
/* ------------------------------------------------------------------ */
export function getAllowedAdminEmails(): string[] {
  const raw = process.env.ADMIN_ALLOWED_EMAILS || "";
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e.length > 0 && e.includes("@"));
}

export function isStrictAllowlistActive(): boolean {
  return (
    getAllowedAdminEmails().length > 0 ||
    process.env.ADMIN_STRICT_ALLOWLIST === "true"
  );
}

export function isEmailAllowedForAdmin(email: string): boolean {
  const allowed = getAllowedAdminEmails();
  if (allowed.length === 0) {
    // If ADMIN_STRICT_ALLOWLIST=true and list is empty, block all
    return process.env.ADMIN_STRICT_ALLOWLIST !== "true";
  }
  return allowed.includes(email.trim().toLowerCase());
}

/**
 * Returns true ONLY if ADMIN_ALLOWED_EMAILS is configured and explicitly lists this email.
 */
export function isExplicitlyInEnvAllowlist(email: string): boolean {
  const allowed = getAllowedAdminEmails();
  if (allowed.length === 0) return false;
  return allowed.includes(email.trim().toLowerCase());
}

/* ------------------------------------------------------------------ */
/*  In-memory Rate Limiter for Admin Login (5 attempts / 15 min)       */
/* ------------------------------------------------------------------ */
interface RateLimitEntry {
  attempts: number;
  firstAttemptAt: number;
  lockedUntil: number | null;
}

const LOGIN_RATE_LIMIT = new Map<string, RateLimitEntry>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "127.0.0.1";
}

export function checkAdminLoginRateLimit(key: string): {
  allowed: boolean;
  retryAfterSeconds?: number;
  remainingAttempts?: number;
} {
  const now = Date.now();
  const entry = LOGIN_RATE_LIMIT.get(key);

  if (!entry) {
    return { allowed: true, remainingAttempts: MAX_ATTEMPTS };
  }

  if (entry.lockedUntil && now < entry.lockedUntil) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((entry.lockedUntil - now) / 1000),
    };
  }

  if (now - entry.firstAttemptAt > WINDOW_MS) {
    LOGIN_RATE_LIMIT.delete(key);
    return { allowed: true, remainingAttempts: MAX_ATTEMPTS };
  }

  return {
    allowed: true,
    remainingAttempts: Math.max(0, MAX_ATTEMPTS - entry.attempts),
  };
}

export function recordFailedAdminLogin(key: string): {
  locked: boolean;
  retryAfterSeconds?: number;
} {
  const now = Date.now();
  const entry = LOGIN_RATE_LIMIT.get(key);

  if (!entry || now - entry.firstAttemptAt > WINDOW_MS) {
    LOGIN_RATE_LIMIT.set(key, {
      attempts: 1,
      firstAttemptAt: now,
      lockedUntil: null,
    });
    return { locked: false };
  }

  entry.attempts += 1;
  if (entry.attempts >= MAX_ATTEMPTS) {
    entry.lockedUntil = now + LOCKOUT_MS;
    return {
      locked: true,
      retryAfterSeconds: Math.ceil(LOCKOUT_MS / 1000),
    };
  }

  return { locked: false };
}

export function clearAdminLoginRateLimit(key: string): void {
  LOGIN_RATE_LIMIT.delete(key);
}

/* ------------------------------------------------------------------ */
/*  Admin Login Activity Logger                                        */
/* ------------------------------------------------------------------ */
export async function logAdminActivity(params: {
  userId: string;
  email: string;
  adminRole: AdminRole | null;
  ip: string;
  userAgent: string;
  action: "login" | "logout" | "failed";
  failReason?: string;
}): Promise<void> {
  try {
    const logs = await getAdminLoginLogsCollection();
    await logs.insertOne({
      userId: params.userId,
      email: params.email.toLowerCase(),
      adminRole: params.adminRole,
      ip: params.ip,
      userAgent: params.userAgent.slice(0, 300),
      action: params.action,
      failReason: params.failReason || null,
      createdAt: new Date(),
    });
  } catch (err) {
    console.error("[AdminLoginLog Error]:", err);
  }
}

/* ------------------------------------------------------------------ */
/*  Backend Admin Auth & Permission Guard                              */
/* ------------------------------------------------------------------ */
export interface AdminAuthContext {
  user: SafeUser & { adminRole: AdminRole; isAdminActive: boolean };
}

/**
 * Verifies that the current request has a valid authenticated admin session,
 * that the admin account is active in MongoDB, and optionally that the admin
 * holds the required permission.
 */
export async function requireAdmin(
  requiredPermission?: AdminPermission
): Promise<
  | { ok: true; context: AdminAuthContext }
  | { ok: false; response: NextResponse }
> {
  const session = await getCurrentSession();

  if (!session || !ObjectId.isValid(session.userId)) {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 }
      ),
    };
  }

  if (session.role !== "admin") {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Forbidden. Administrator access required." },
        { status: 403 }
      ),
    };
  }

  const users = await getUsersCollection();
  const dbUser = await users.findOne(
    { _id: new ObjectId(session.userId) },
    { projection: { passwordHash: 0 } }
  );

  if (!dbUser) {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Forbidden. Valid admin role required." },
        { status: 403 }
      ),
    };
  }

  const envGranted = isExplicitlyInEnvAllowlist(dbUser.email);

  if (dbUser.role !== "admin" && !envGranted) {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Forbidden. Administrator access required." },
        { status: 403 }
      ),
    };
  }

  const effectiveAdminRole: AdminRole = dbUser.adminRole || "super_admin";

  // Check active status (default true if field missing on legacy admin)
  const isAdminActive = dbUser.isAdminActive !== false;
  if (!isAdminActive) {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Your admin account has been deactivated." },
        { status: 403 }
      ),
    };
  }

  // Check .env.local Gmail/email allowlist
  if (!isEmailAllowedForAdmin(dbUser.email)) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          success: false,
          error:
            "Access denied. Your email is not permitted in ADMIN_ALLOWED_EMAILS.",
        },
        { status: 403 }
      ),
    };
  }

  if (requiredPermission && !hasPermission(effectiveAdminRole, requiredPermission)) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          success: false,
          error: `Insufficient permissions. Missing '${requiredPermission}'.`,
        },
        { status: 403 }
      ),
    };
  }

  return {
    ok: true,
    context: {
      user: {
        _id: dbUser._id!.toString(),
        name: dbUser.name,
        email: dbUser.email,
        role: "admin",
        adminRole: effectiveAdminRole,
        isEnvAdmin: envGranted,
        isAdminActive,
        image: dbUser.image || null,
        bio: dbUser.bio || null,
        createdAt: dbUser.createdAt,
      },
    },
  };
}
