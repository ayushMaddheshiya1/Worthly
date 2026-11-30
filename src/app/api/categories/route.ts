import { NextResponse } from "next/server";
import { getCategoriesWithCounts, handleProductApiError } from "@/lib/db/products";

export async function GET() {
  try {
    const categories = await getCategoriesWithCounts();
    return NextResponse.json({
      success: true,
      data: categories,
      categories,
    });
  } catch (err: unknown) {
    return handleProductApiError(err, "GET /api/categories", "Failed to fetch categories");
  }
}
