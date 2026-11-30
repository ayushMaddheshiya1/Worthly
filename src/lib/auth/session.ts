import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { verifySessionToken, type SessionPayload } from "./jwt";
import { SESSION_COOKIE_NAME, getSessionCookieOptions } from "./constants";
import { getUsersCollection } from "@/lib/db/collections";
import { isExplicitlyInEnvAllowlist } from "./admin-guard";
import type { SafeUser } from "@/types/user";

export { SESSION_COOKIE_NAME };

/**
 * Attaches the signed HttpOnly session cookie to an outgoing response.
 */
export function attachSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
}

/**
 * Clears the session cookie on logout or invalid session cleanup.
 */
export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", getSessionCookieOptions(0));
}

export async function getCurrentSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const session = await getCurrentSession();
  if (!session || !ObjectId.isValid(session.userId)) {
    return null;
  }

  const users = await getUsersCollection();
  const user = await users.findOne(
    { _id: new ObjectId(session.userId) },
    { projection: { passwordHash: 0 } }
  );

  if (!user) return null;

  const isEnvAdmin = isExplicitlyInEnvAllowlist(user.email);
  const effectiveRole = isEnvAdmin ? "admin" : user.role;
  const effectiveAdminRole = isEnvAdmin
    ? user.adminRole || "super_admin"
    : user.adminRole || null;

  return {
    _id: user._id!.toString(),
    name: user.name,
    email: user.email,
    role: effectiveRole,
    adminRole: effectiveAdminRole,
    isEnvAdmin,
    image: user.image || null,
    bio: user.bio || null,
    createdAt: user.createdAt,
  };
}

/**
 * Safely parses a JSON request body, returning null if malformed.
 */
export async function parseJsonBody(req: Request): Promise<unknown | null> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

/**
 * Maps unexpected auth route errors to safe HTTP status codes without leaking internals.
 */
export function handleAuthRouteError(err: unknown, fallbackMessage: string): NextResponse {
  const message = err instanceof Error ? err.message : "Internal Server Error";
  console.error("[Auth API Error]:", message);

  const isDbError =
    message.includes("ECONNREFUSED") ||
    message.includes("connection") ||
    message.includes("timed out") ||
    message.includes("connect") ||
    message.includes("Database");

  return NextResponse.json(
    {
      success: false,
      error: isDbError
        ? "Database connection unreachable. Please check MONGODB_URI in .env.local or ensure MongoDB is running."
        : fallbackMessage,
    },
    { status: isDbError ? 503 : 500 }
  );
}
