import { NextResponse } from "next/server";
import {
  clearSessionCookie,
  getCurrentUser,
  handleAuthRouteError,
} from "@/lib/auth/session";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      const response = NextResponse.json(
        {
          success: false,
          error: "Not authenticated",
        },
        { status: 401 }
      );
      clearSessionCookie(response);
      return response;
    }

    return NextResponse.json({
      success: true,
      user,
    });
  } catch (err: unknown) {
    return handleAuthRouteError(err, "Failed to verify session.");
  }
}
