import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getCurrentSession } from "@/lib/auth/session";
import { parseJsonBody } from "@/lib/auth/session";
import { reviewCreateSchema } from "@/lib/validations/review";
import {
  getProductsCollection,
  getReviewsCollection,
} from "@/lib/db/collections";
import {
  getProductReviewsList,
  recalculateProductRatingStats,
} from "@/lib/db/reviews";
import type { Review } from "@/types/review";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const session = await getCurrentSession();
    if (!session || !session.userId) {
      return NextResponse.json(
        {
          success: false,
          error: "You must be signed in to submit a review.",
        },
        { status: 401 }
      );
    }

    const body = await parseJsonBody(req);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const parsed = reviewCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { productId, rating, title, body: reviewBody, pros, cons } = parsed.data;

    if (!ObjectId.isValid(productId) && typeof productId === "string") {
      // In case product is passed by slug or invalid id
    }

    const [productsCol, reviewsCol] = await Promise.all([
      getProductsCollection(),
      getReviewsCollection(),
    ]);

    // Lookup product by ObjectId or slug
    const productQuery = ObjectId.isValid(productId)
      ? { _id: new ObjectId(productId), isActive: true }
      : { slug: productId, isActive: true };

    const product = await productsCol.findOne(productQuery);
    if (!product || !product._id) {
      return NextResponse.json(
        { success: false, error: "Product not found." },
        { status: 404 }
      );
    }

    const userObjectId = new ObjectId(session.userId);
    const prodObjectId = product._id;

    // Check if user has already reviewed this product
    const existing = await reviewsCol.findOne({
      product: prodObjectId,
      user: userObjectId,
    });

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          error: "You have already submitted a review for this product. You can edit your existing review instead.",
        },
        { status: 409 }
      );
    }

    const now = new Date();
    const sentiment =
      rating >= 4 ? "positive" : rating === 3 ? "neutral" : "negative";

    const newReview: Review = {
      product: prodObjectId,
      user: userObjectId,
      rating: rating as 1 | 2 | 3 | 4 | 5,
      title,
      body: reviewBody,
      pros: pros || [],
      cons: cons || [],
      images: [],
      helpfulVotes: 0,
      status: "approved",
      isVerifiedPurchase: false,
      sentiment,
      createdAt: now,
      updatedAt: now,
    };

    const insertResult = await reviewsCol.insertOne(newReview);

    // Recalculate and update product rating statistics in MongoDB
    const updatedStats = await recalculateProductRatingStats(prodObjectId);

    return NextResponse.json(
      {
        success: true,
        message: "Your review has been published!",
        review: {
          _id: insertResult.insertedId.toString(),
          ...newReview,
          user: {
            _id: session.userId,
            name: session.name,
            image: session.image || null,
          },
          createdAt: now.toISOString(),
          isAuthor: true,
        },
        ratingStats: updatedStats,
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[POST /api/reviews Error]:", message);

    return NextResponse.json(
      { success: false, error: "Failed to submit review. Please try again." },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId") || searchParams.get("product");

    if (!productId) {
      return NextResponse.json(
        { success: false, error: "productId parameter is required." },
        { status: 400 }
      );
    }

    const session = await getCurrentSession();
    const reviews = await getProductReviewsList(productId, session?.userId);

    return NextResponse.json({
      success: true,
      reviews,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[GET /api/reviews Error]:", message);

    return NextResponse.json(
      { success: false, error: "Failed to retrieve reviews." },
      { status: 500 }
    );
  }
}
