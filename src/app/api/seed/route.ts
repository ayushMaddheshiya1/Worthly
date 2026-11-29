import { NextResponse } from "next/server";
import { runDatabaseSeed } from "@/lib/db/seed";

export async function POST() {
  try {
    const result = await runDatabaseSeed();
    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      {
        success: false,
        error: "Seeding failed",
        details: message,
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  // Allow GET in dev for fast browser or curl initialization
  return POST();
}
