import { NextResponse } from "next/server";
import { getBrandsList, handleProductApiError } from "@/lib/db/products";

export async function GET() {
  try {
    const brands = await getBrandsList();
    return NextResponse.json({
      success: true,
      data: brands,
    });
  } catch (err: unknown) {
    return handleProductApiError(err, "GET /api/brands", "Failed to fetch brands");
  }
}
