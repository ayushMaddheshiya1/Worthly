import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { productSlugSchema } from "@/lib/validations/product";
import { getProductsCollection } from "@/lib/db/collections";
import { handleProductApiError } from "@/lib/db/products";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

const VIEW_COOKIE_PREFIX = "worthly_pv_";
const VIEW_COOLDOWN_SECONDS = 60 * 15; // 15 minutes per product per client cookie

export async function POST(_req: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const parsed = productSlugSchema.safeParse(slug);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid product slug" },
        { status: 400 }
      );
    }

    const validSlug = parsed.data;
    const cookieName = `${VIEW_COOKIE_PREFIX}${validSlug.slice(0, 64)}`;
    const cookieStore = await cookies();

    // Prevent duplicate increments on rapid reloads or strict-mode double renders
    if (cookieStore.get(cookieName)) {
      return NextResponse.json({
        success: true,
        incremented: false,
      });
    }

    const productsCol = await getProductsCollection();
    const updated = await productsCol.findOneAndUpdate(
      { slug: validSlug, isActive: true },
      { $inc: { viewCount: 1 } },
      { projection: { viewCount: 1 }, returnDocument: "after" }
    );

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    const response = NextResponse.json({
      success: true,
      incremented: true,
      data: { viewCount: updated.viewCount },
    });

    response.cookies.set(cookieName, "1", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: VIEW_COOLDOWN_SECONDS,
    });

    return response;
  } catch (err: unknown) {
    return handleProductApiError(
      err,
      "POST /api/products/[slug]/view",
      "Failed to track product view"
    );
  }
}
