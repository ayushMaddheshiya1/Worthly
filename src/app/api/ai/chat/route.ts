import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import {
  getProductsCollection,
  getBrandsCollection,
  getCategoriesCollection,
} from "@/lib/db/collections";
import { getProductReviewsList } from "@/lib/db/reviews";
import {
  generateProductChatReply,
  type ChatTurn,
  type ProductComparisonInput,
  type ProductReviewExcerpt,
  type RecommendedProductDTO,
} from "@/lib/ai/gemini";

export const dynamic = "force-dynamic";

const chatRateLimit = new Map<string, { count: number; resetAt: number }>();

function checkChatRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = chatRateLimit.get(ip);
  if (!entry || now > entry.resetAt) {
    chatRateLimit.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 15) return false;
  entry.count++;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      req.headers.get("x-real-ip") ||
      "anonymous";

    if (!checkChatRateLimit(ip)) {
      return NextResponse.json(
        { success: false, error: "Too many messages. Please wait a minute." },
        { status: 429 }
      );
    }

    let body: {
      productId?: string;
      conversationId?: string;
      message?: string;
      history?: ChatTurn[];
    };
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid request body." },
        { status: 400 }
      );
    }

    const productId = (body.productId || "").trim();
    const message = (body.message || "").trim();
    const conversationId =
      (body.conversationId || "").trim() || crypto.randomUUID();
    const history = Array.isArray(body.history) ? body.history.slice(-8) : [];

    if (!productId) {
      return NextResponse.json(
        { success: false, error: "Product context is required." },
        { status: 400 }
      );
    }
    if (message.length < 2 || message.length > 500) {
      return NextResponse.json(
        {
          success: false,
          error: "Message must be between 2 and 500 characters.",
        },
        { status: 400 }
      );
    }

    const [productsCol, brandsCol, categoriesCol] = await Promise.all([
      getProductsCollection(),
      getBrandsCollection(),
      getCategoriesCollection(),
    ]);

    const productQuery = ObjectId.isValid(productId)
      ? { _id: new ObjectId(productId), isActive: true }
      : { slug: productId, isActive: true };

    const productDoc = await productsCol.findOne(productQuery);
    if (!productDoc) {
      return NextResponse.json(
        { success: false, error: "Product not found." },
        { status: 404 }
      );
    }

    const [brandDoc, categoryDoc, reviews, relatedDocs] = await Promise.all([
      productDoc.brand ? brandsCol.findOne({ _id: productDoc.brand }) : null,
      productDoc.category ? categoriesCol.findOne({ _id: productDoc.category }) : null,
      getProductReviewsList(productDoc._id),
      productsCol
        .find({ _id: { $ne: productDoc._id }, isActive: true })
        .sort({ "ratingStats.average": -1 })
        .limit(6)
        .toArray(),
    ]);

    const reviewExcerpts: ProductReviewExcerpt[] = reviews.map((r) => ({
      rating: r.rating,
      title: r.title,
      body: r.body,
      pros: r.pros,
      cons: r.cons,
      sentiment: r.sentiment,
      isVerifiedPurchase: r.isVerifiedPurchase,
    }));

    const productInput: ProductComparisonInput = {
      _id: productDoc._id.toString(),
      name: productDoc.name,
      slug: productDoc.slug,
      brand: brandDoc?.name || "Unknown Brand",
      category: categoryDoc?.name || "General",
      price: productDoc.priceRange,
      ratingStats: productDoc.ratingStats || {
        average: 0,
        totalReviews: 0,
        distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      },
      specifications:
        (productDoc.specifications as Record<string, string | number | boolean>) || {},
      reviews: reviewExcerpts,
    };

    const relatedProducts: RecommendedProductDTO[] = relatedDocs.map((rp) => ({
      _id: rp._id.toString(),
      name: rp.name,
      slug: rp.slug,
      thumbnail: rp.thumbnail || "",
      price: rp.priceRange?.min ?? null,
      currency: rp.priceRange?.currency || "INR",
      rating: rp.ratingStats?.average || 0,
    }));

    const result = await generateProductChatReply({
      product: productInput,
      relatedProducts,
      message,
      history,
    });

    return NextResponse.json({
      success: true,
      conversationId,
      reply: result.reply,
      recommendedProducts: result.recommendedProducts,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        success: false,
        error:
          err instanceof Error
            ? err.message
            : "Worthly AI is temporarily unavailable.",
      },
      { status: 503 }
    );
  }
}
