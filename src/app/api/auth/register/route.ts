import { NextResponse } from "next/server";
import { registerSchema } from "@/lib/validations/auth";
import { getUsersCollection } from "@/lib/db/collections";
import { hashPassword } from "@/lib/auth/password";
import { signSessionToken } from "@/lib/auth/jwt";
import { SESSION_COOKIE_NAME } from "@/lib/auth/constants";
import type { User, SafeUser } from "@/types/user";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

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

    const { name, email, password } = parsed.data;
    const users = await getUsersCollection();

    // Check if user already exists
    const existing = await users.findOne({ email });
    if (existing) {
      return NextResponse.json(
        {
          success: false,
          error: "An account with this email address already exists.",
        },
        { status: 409 }
      );
    }

    // Hash password securely
    const passwordHash = await hashPassword(password);

    // Determine initial role: first user or admin domain gets admin privileges
    const userCount = await users.countDocuments();
    const role: "admin" | "user" =
      userCount === 0 || email === "admin@worthly.com" ? "admin" : "user";

    const newUser: User = {
      name,
      email,
      passwordHash,
      role,
      isEmailVerified: false,
      provider: "credentials",
      image: null,
      bio: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const insertResult = await users.insertOne(newUser);
    const userId = insertResult.insertedId.toString();

    // Create session token
    const token = await signSessionToken({
      userId,
      email,
      name,
      role,
      image: null,
    });

    const safeUser: SafeUser = {
      _id: userId,
      name,
      email,
      role,
      image: null,
      bio: null,
      createdAt: newUser.createdAt,
    };

    const response = NextResponse.json(
      {
        success: true,
        message: "Account registered successfully",
        user: safeUser,
      },
      { status: 201 }
    );

    // Set secure HTTP-only session cookie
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
    console.error("[Register API Error]:", message);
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
          : "Registration failed. Please try again.",
      },
      { status: isDbError ? 503 : 500 }
    );
  }
}
