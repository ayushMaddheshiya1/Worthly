import { NextResponse } from "next/server";
import { MongoServerError } from "mongodb";
import { registerSchema } from "@/lib/validations/auth";
import { getUsersCollection } from "@/lib/db/collections";
import { hashPassword } from "@/lib/auth/password";
import { signSessionToken } from "@/lib/auth/jwt";
import {
  attachSessionCookie,
  handleAuthRouteError,
  parseJsonBody,
} from "@/lib/auth/session";
import type { User, SafeUser } from "@/types/user";

export async function POST(req: Request) {
  try {
    const body = await parseJsonBody(req);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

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

    // Check if email already exists
    const existing = await users.findOne({ email }, { projection: { _id: 1 } });
    if (existing) {
      return NextResponse.json(
        {
          success: false,
          error: "An account with this email address already exists.",
        },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const now = new Date();

    // Public registration always assigns standard "user" role (never trust client roles)
    const newUser: User = {
      name,
      email,
      passwordHash,
      role: "user",
      isEmailVerified: false,
      provider: "credentials",
      image: null,
      bio: null,
      createdAt: now,
      updatedAt: now,
    };

    const insertResult = await users.insertOne(newUser);
    const userId = insertResult.insertedId.toString();

    const token = await signSessionToken({
      userId,
      email,
      name,
      role: newUser.role,
      image: null,
    });

    const safeUser: SafeUser = {
      _id: userId,
      name,
      email,
      role: newUser.role,
      image: null,
      bio: null,
      createdAt: now,
    };

    const response = NextResponse.json(
      {
        success: true,
        message: "Account registered successfully",
        user: safeUser,
      },
      { status: 201 }
    );

    attachSessionCookie(response, token);
    return response;
  } catch (err: unknown) {
    if (err instanceof MongoServerError && err.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          error: "An account with this email address already exists.",
        },
        { status: 409 }
      );
    }
    return handleAuthRouteError(err, "Registration failed. Please try again.");
  }
}
