import { SignJWT, jwtVerify, type JWTPayload } from "jose";

const JWT_SECRET = process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET || "worthly_super_secure_jwt_secret_dev_key_32chars!";
const secretKey = new TextEncoder().encode(JWT_SECRET);

export interface SessionPayload extends JWTPayload {
  userId: string;
  email: string;
  name: string;
  role: "user" | "admin";
  image?: string | null;
}

export async function signSessionToken(payload: Omit<SessionPayload, "iat" | "exp" | "nbf">): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d") // 30-day session
    .sign(secretKey);
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}
