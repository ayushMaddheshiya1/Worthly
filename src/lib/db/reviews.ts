import { ObjectId } from "mongodb";
import {
  getProductsCollection,
  getReviewsCollection,
  getUsersCollection,
} from "./collections";
import type { RatingStats } from "@/types/product";
import type { ProductReviewDTO } from "./products";

/**
 * Recalculates product rating statistics (average, totalReviews, distribution)
 * based exclusively on approved reviews in MongoDB.
 */
export async function recalculateProductRatingStats(
  productIdInput: ObjectId | string
): Promise<RatingStats> {
  const productId =
    typeof productIdInput === "string"
      ? new ObjectId(productIdInput)
      : productIdInput;

  const [reviewsCol, productsCol] = await Promise.all([
    getReviewsCollection(),
    getProductsCollection(),
  ]);

  const statsAggregation = await reviewsCol
    .aggregate<{
      _id: null;
      average: number;
      total: number;
      stars1: number;
      stars2: number;
      stars3: number;
      stars4: number;
      stars5: number;
    }>([
      {
        $match: {
          product: productId,
          status: "approved",
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          average: { $avg: "$rating" },
          stars1: {
            $sum: { $cond: [{ $eq: ["$rating", 1] }, 1, 0] },
          },
          stars2: {
            $sum: { $cond: [{ $eq: ["$rating", 2] }, 1, 0] },
          },
          stars3: {
            $sum: { $cond: [{ $eq: ["$rating", 3] }, 1, 0] },
          },
          stars4: {
            $sum: { $cond: [{ $eq: ["$rating", 4] }, 1, 0] },
          },
          stars5: {
            $sum: { $cond: [{ $eq: ["$rating", 5] }, 1, 0] },
          },
        },
      },
    ])
    .toArray();

  const agg = statsAggregation[0];
  const totalReviews = agg?.total ?? 0;
  const rawAverage = agg?.average ?? 0;
  // Round average to 1 decimal place
  const average = totalReviews > 0 ? Math.round(rawAverage * 10) / 10 : 0;

  const ratingStats: RatingStats = {
    average,
    totalReviews,
    distribution: {
      1: agg?.stars1 ?? 0,
      2: agg?.stars2 ?? 0,
      3: agg?.stars3 ?? 0,
      4: agg?.stars4 ?? 0,
      5: agg?.stars5 ?? 0,
    },
  };

  await productsCol.updateOne(
    { _id: productId },
    {
      $set: {
        ratingStats,
        updatedAt: new Date(),
      },
    }
  );

  return ratingStats;
}

export interface EnrichedReviewDTO extends ProductReviewDTO {
  status: "pending" | "approved" | "rejected";
  isAuthor?: boolean;
}

/**
 * Fetches reviews for a given product ID, populating safe reviewer profile info.
 * Includes user's own reviews even if pending.
 */
export async function getProductReviewsList(
  productIdInput: ObjectId | string,
  currentUserId?: string
): Promise<EnrichedReviewDTO[]> {
  const productId =
    typeof productIdInput === "string"
      ? new ObjectId(productIdInput)
      : productIdInput;

  const [reviewsCol, usersCol] = await Promise.all([
    getReviewsCollection(),
    getUsersCollection(),
  ]);

  const queryMatch: Record<string, unknown> = {
    product: productId,
  };

  if (currentUserId && ObjectId.isValid(currentUserId)) {
    queryMatch.$or = [
      { status: "approved" },
      { user: new ObjectId(currentUserId) },
    ];
  } else {
    queryMatch.status = "approved";
  }

  const reviewDocs = await reviewsCol
    .find(queryMatch)
    .sort({ createdAt: -1 })
    .limit(50)
    .toArray();

  const reviewerIds = Array.from(
    new Set(reviewDocs.map((r) => r.user?.toString()).filter(Boolean))
  ).map((id) => new ObjectId(id));

  const reviewers =
    reviewerIds.length > 0
      ? await usersCol
          .find(
            { _id: { $in: reviewerIds } },
            { projection: { name: 1, image: 1 } }
          )
          .toArray()
      : [];

  const reviewerMap = new Map(reviewers.map((u) => [u._id!.toString(), u]));

  return reviewDocs.map((rev) => {
    const reviewer = rev.user ? reviewerMap.get(rev.user.toString()) : undefined;
    const authorId = rev.user ? rev.user.toString() : "";
    return {
      _id: rev._id!.toString(),
      rating: rev.rating,
      title: rev.title,
      body: rev.body,
      pros: rev.pros || [],
      cons: rev.cons || [],
      images: rev.images || [],
      helpfulVotes: rev.helpfulVotes ?? 0,
      isVerifiedPurchase: Boolean(rev.isVerifiedPurchase),
      sentiment: rev.sentiment ?? null,
      status: rev.status,
      createdAt: rev.createdAt
        ? rev.createdAt.toISOString()
        : new Date().toISOString(),
      isAuthor: Boolean(currentUserId && currentUserId === authorId),
      user: {
        _id: authorId,
        name: reviewer?.name || "Worthly Member",
        image: reviewer?.image || null,
      },
    };
  });
}
