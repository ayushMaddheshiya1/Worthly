import { cookies } from "next/headers";
import { verifySessionToken, type SessionPayload } from "./jwt";
import { SESSION_COOKIE_NAME } from "./constants";
import { getUsersCollection } from "@/lib/db/collections";
import { ObjectId } from "mongodb";
import type { SafeUser } from "@/types/user";

export { SESSION_COOKIE_NAME };

export async function getCurrentSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const session = await getCurrentSession();
  if (!session) return null;

  try {
    const users = await getUsersCollection();
    const user = await users.findOne({ _id: new ObjectId(session.userId) });
    if (!user) return null;

    return {
      _id: user._id!.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      image: user.image || null,
      bio: user.bio || null,
      createdAt: user.createdAt,
    };
  } catch {
    // If DB is temporarily unreachable, fallback to verified JWT payload
    return {
      _id: session.userId,
      name: session.name,
      email: session.email,
      role: session.role,
      image: session.image || null,
      createdAt: new Date(),
    };
  }
}
