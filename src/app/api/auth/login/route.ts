import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validations/auth";
import { getUsersCollection } from "@/lib/db/collections";
import { verifyPassword } from "@/lib/auth/password";
import { signSessionToken } from "@/lib/auth/jwt";
import { SESSION_COOKIE_NAME } from "@/lib/auth/constants";
import type { SafeUser } from "@/types/user";

export async function POST(req: Request) {
  try {
    const body = await req.json();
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

    // Create session token
    const token = await signSessionToken({
      userId,
      email: user.email,
      name: user.name,
      role: user.role,
      image: user.image || null,
    });

    const safeUser: SafeUser = {
      _id: userId,
      name: user.name,
      email: user.email,
      role: user.role,
      image: user.image || null,
      bio: user.bio || null,
      createdAt: user.createdAt,
    };

    const response = NextResponse.json({
      success: true,
      message: "Signed in successfully",
      user: safeUser,
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });

    return response;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    console.error("[Login API Error]:", message);
    const isDbError =
      message.includes("ECONNREFUSED") ||
      message.includes("connection") ||
      message.includes("timed out") ||
      message.includes("connect");

    return NextResponse.json(
      {
        success: false,
        error: isDbError
          ? "Database connection unreachable. Please provide a MongoDB Atlas URI in .env.local or start your local MongoDB service."
          : "Authentication failed. Please try again.",
      },
      { status: isDbError ? 503 : 500 }
    );
  }
}
