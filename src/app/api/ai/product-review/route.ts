import { NextRequest, NextResponse } from "next/server";
import { generateProductAnalysis } from "@/lib/ai/gemini";

/** Simple in-process rate limiter: max 10 requests per IP per minute */
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 60_000;

function getRateLimitKey(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    req.headers.get("x-real-ip") ||
    "anonymous"
  );
}

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT) return false;
  entry.count++;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    // Rate limit
    const ipKey = getRateLimitKey(req);
    if (!checkRateLimit(ipKey)) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many requests. Please wait a minute before trying again.",
        },
        { status: 429 }
      );
    }

    // Parse body
    let body: { query?: string };
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid request body." },
        { status: 400 }
      );
    }

    const query = (body.query || "").trim();

    // Validation
    if (!query) {
      return NextResponse.json(
        { success: false, error: "Product name cannot be empty." },
        { status: 400 }
      );
    }
    if (query.length < 2) {
      return NextResponse.json(
        {
          success: false,
          error: "Product name is too short. Please enter at least 2 characters.",
        },
        { status: 400 }
      );
    }
    if (query.length > 150) {
      return NextResponse.json(
        {
          success: false,
          error: "Product name is too long. Please keep it under 150 characters.",
        },
        { status: 400 }
      );
    }

    // Generate AI analysis
    const analysis = await generateProductAnalysis(query);

    return NextResponse.json({
      success: true,
      source: "gemini",
      data: analysis,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "An unexpected error occurred.";

    // Don't expose internal Gemini errors
    const isKeyError =
      message.toLowerCase().includes("api key") ||
      message.toLowerCase().includes("not configured");
    const isTimeout = message.toLowerCase().includes("timed out");
    const isFormat = message.toLowerCase().includes("unexpected response format");

    let userMessage = "Gemini AI is temporarily unavailable. Please try again.";
    if (isKeyError) userMessage = "AI service is not configured. Contact the administrator.";
    if (isTimeout) userMessage = "AI request timed out. Please try again.";
    if (isFormat) userMessage = "AI returned an unexpected response. Please retry.";

    return NextResponse.json(
      { success: false, error: userMessage },
      { status: 503 }
    );
  }
}

// Disallow GET — always POST
export async function GET() {
  return NextResponse.json(
    { success: false, error: "Method not allowed. Use POST." },
    { status: 405 }
  );
}
