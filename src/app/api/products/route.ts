import { NextResponse } from "next/server";
import { productListQuerySchema } from "@/lib/validations/product";
import { handleProductApiError, queryProducts } from "@/lib/db/products";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    // Build raw query object omitting empty strings so optional Zod defaults work cleanly
    const rawParams: Record<string, string> = {};
    const keys = [
      "page",
      "limit",
      "search",
      "q",
      "category",
      "brand",
      "minPrice",
      "maxPrice",
      "minRating",
      "maxRating",
      "sort",
      "featured",
      "trending",
      "slugs",
    ];

    for (const key of keys) {
      const value = searchParams.get(key);
      if (value !== null && value.trim() !== "") {
        rawParams[key] = value;
      }
    }

    // Support ?q= as an alias for ?search=
    if (!rawParams.search && rawParams.q) {
      rawParams.search = rawParams.q;
    }

    const parsed = productListQuerySchema.safeParse(rawParams);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid query parameters",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const includeDetails = searchParams.get("includeDetails") === "true";
    const result = await queryProducts({
      ...parsed.data,
      includeDetails,
    });

    return NextResponse.json({
      success: true,
      data: result.items,
      pagination: result.pagination,
    });
  } catch (err: unknown) {
    return handleProductApiError(err, "GET /api/products", "Failed to fetch products");
  }
}
