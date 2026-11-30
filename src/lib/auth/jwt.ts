import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { SESSION_MAX_AGE_SECONDS } from "./constants";
import type { AdminRole } from "@/types/admin";

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET;
  if (!secret || secret.trim().length < 16) {
    throw new Error(
      "Missing or weak JWT signing secret. Set JWT_SECRET or NEXTAUTH_SECRET in .env.local (at least 16 characters, 32+ recommended)."
    );
  }
  return new TextEncoder().encode(secret);
}

export interface SessionPayload extends JWTPayload {
  userId: string;
  email: string;
  name: string;
  role: "user" | "admin";
  adminRole?: AdminRole | null;
  image?: string | null;
}

export async function signSessionToken(
  payload: Omit<SessionPayload, "iat" | "exp" | "nbf">
): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.userId !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string" ||
      (payload.role !== "user" && payload.role !== "admin")
    ) {
      return null;
    }
    return payload as SessionPayload;
  } catch {
    return null;
  }
}
