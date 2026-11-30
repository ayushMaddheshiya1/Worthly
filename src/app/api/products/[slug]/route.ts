import { NextResponse } from "next/server";
import { productSlugSchema } from "@/lib/validations/product";
import { getProductDetailBySlug, handleProductApiError } from "@/lib/db/products";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(_req: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const parsed = productSlugSchema.safeParse(slug);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid product slug",
        },
        { status: 400 }
      );
    }

    const product = await getProductDetailBySlug(parsed.data);

    if (!product) {
      return NextResponse.json(
        {
          success: false,
          message: "Product not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: product,
    });
  } catch (err: unknown) {
    return handleProductApiError(
      err,
      "GET /api/products/[slug]",
      "Failed to fetch product details"
    );
  }
}
