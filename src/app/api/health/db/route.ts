import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/client";
import "@/models"; // Ensures all schemas are registered on Mongoose instance

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const mongooseInstance = await connectToDatabase();
    const connection = mongooseInstance.connection;

    // readyState: 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
    if (connection.readyState !== 1) {
      return NextResponse.json(
        {
          success: false,
          message: "Database connection is not ready",
        },
        { status: 503 }
      );
    }

    // Ping the active database to ensure live socket communication
    await connection.db?.admin().ping();

    const registeredModels = Object.keys(mongooseInstance.models);

    return NextResponse.json({
      success: true,
      message: "MongoDB connected successfully",
      database: connection.name || "worthly",
      models: registeredModels,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[Health Check Error]:", message);

    return NextResponse.json(
      {
        success: false,
        message: "Database disconnected or unavailable",
      },
      { status: 503 }
    );
  }
}
