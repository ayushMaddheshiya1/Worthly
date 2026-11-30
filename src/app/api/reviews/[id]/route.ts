import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getCurrentSession, parseJsonBody } from "@/lib/auth/session";
import { reviewUpdateSchema } from "@/lib/validations/review";
import { getReviewsCollection } from "@/lib/db/collections";
import { recalculateProductRatingStats } from "@/lib/db/reviews";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid review ID." },
        { status: 400 }
      );
    }

    const session = await getCurrentSession();
    if (!session || !session.userId) {
      return NextResponse.json(
        { success: false, error: "Authentication required." },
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

    const parsed = reviewUpdateSchema.safeParse(body);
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

    const reviewsCol = await getReviewsCollection();
    const reviewId = new ObjectId(id);

    const existingReview = await reviewsCol.findOne({ _id: reviewId });
    if (!existingReview) {
      return NextResponse.json(
        { success: false, error: "Review not found." },
        { status: 404 }
      );
    }

    const isAuthor = existingReview.user.toString() === session.userId;
    const isAdmin = session.role === "admin";

    if (!isAuthor && !isAdmin) {
      return NextResponse.json(
        { success: false, error: "You are not authorized to edit this review." },
        { status: 403 }
      );
    }

    const updates: Record<string, unknown> = {
      updatedAt: new Date(),
    };

    if (parsed.data.rating !== undefined) {
      updates.rating = parsed.data.rating;
      updates.sentiment =
        parsed.data.rating >= 4
          ? "positive"
          : parsed.data.rating === 3
          ? "neutral"
          : "negative";
    }
    if (parsed.data.title !== undefined) updates.title = parsed.data.title;
    if (parsed.data.body !== undefined) updates.body = parsed.data.body;
    if (parsed.data.pros !== undefined) updates.pros = parsed.data.pros;
    if (parsed.data.cons !== undefined) updates.cons = parsed.data.cons;

    await reviewsCol.updateOne({ _id: reviewId }, { $set: updates });

    // Recalculate rating stats if rating changed
    let updatedStats = null;
    if (parsed.data.rating !== undefined && existingReview.product) {
      updatedStats = await recalculateProductRatingStats(existingReview.product);
    }

    return NextResponse.json({
      success: true,
      message: "Review updated successfully.",
      ratingStats: updatedStats,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[PATCH /api/reviews/[id] Error]:", message);

    return NextResponse.json(
      { success: false, error: "Failed to update review." },
      { status: 500 }
    );
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid review ID." },
        { status: 400 }
      );
    }

    const session = await getCurrentSession();
    if (!session || !session.userId) {
      return NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 }
      );
    }

    const reviewsCol = await getReviewsCollection();
    const reviewId = new ObjectId(id);

    const existingReview = await reviewsCol.findOne({ _id: reviewId });
    if (!existingReview) {
      return NextResponse.json(
        { success: false, error: "Review not found." },
        { status: 404 }
      );
    }

    const isAuthor = existingReview.user.toString() === session.userId;
    const isAdmin = session.role === "admin";

    if (!isAuthor && !isAdmin) {
      return NextResponse.json(
        { success: false, error: "You are not authorized to delete this review." },
        { status: 403 }
      );
    }

    await reviewsCol.deleteOne({ _id: reviewId });

    // Recalculate product rating stats
    const updatedStats = await recalculateProductRatingStats(existingReview.product);

    return NextResponse.json({
      success: true,
      message: "Review deleted successfully.",
      ratingStats: updatedStats,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[DELETE /api/reviews/[id] Error]:", message);

    return NextResponse.json(
      { success: false, error: "Failed to delete review." },
      { status: 500 }
    );
  }
}
