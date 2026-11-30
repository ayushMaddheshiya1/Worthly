import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import {
  getProductsCollection,
  getReviewsCollection,
  getUsersCollection,
  getCategoriesCollection,
} from "@/lib/db/collections";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [productsCol, reviewsCol, usersCol, categoriesCol] = await Promise.all([
      getProductsCollection(),
      getReviewsCollection(),
      getUsersCollection(),
      getCategoriesCollection(),
    ]);

    const [
      totalProducts,
      totalUsers,
      totalReviews,
      allProducts,
      allReviews,
      allCategories,
    ] = await Promise.all([
      productsCol.countDocuments({ isActive: true }),
      usersCol.countDocuments({}),
      reviewsCol.countDocuments({}),
      productsCol
        .find({ isActive: true })
        .sort({ "ratingStats.average": -1, "ratingStats.totalReviews": -1 })
        .limit(50)
        .toArray(),
      reviewsCol.find({}).sort({ createdAt: -1 }).limit(30).toArray(),
      categoriesCol.find({ isActive: true }).toArray(),
    ]);

    // Calculate average rating & sentiment distribution from real data
    let ratingSum = 0;
    let ratingCount = 0;
    const ratingDist: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    const sentimentDist = { positive: 0, neutral: 0, negative: 0 };

    for (const r of allReviews) {
      if (typeof r.rating === "number") {
        ratingSum += r.rating;
        ratingCount++;
        const star = Math.min(5, Math.max(1, Math.round(r.rating)));
        ratingDist[star] = (ratingDist[star] || 0) + 1;
      }
      if (r.sentiment === "positive" || r.rating >= 4) sentimentDist.positive++;
      else if (r.sentiment === "negative" || r.rating <= 2) sentimentDist.negative++;
      else sentimentDist.neutral++;
    }

    // Fallback to product ratingStats if few individual review docs exist
    const avgRating =
      ratingCount > 0
        ? Math.round((ratingSum / ratingCount) * 10) / 10
        : allProducts.length > 0
          ? Math.round(
              (allProducts.reduce((s, p) => s + (p.ratingStats?.average || 0), 0) /
                allProducts.length) *
                10
            ) / 10
          : 0;

    // Populate reviewer & product info for recentReviews
    const userIds = Array.from(
      new Set(allReviews.map((r) => r.user?.toString()).filter(Boolean))
    ).map((id) => new ObjectId(id));
    const productIds = Array.from(
      new Set(allReviews.map((r) => r.product?.toString()).filter(Boolean))
    ).map((id) => new ObjectId(id));

    const [reviewUsers, reviewProducts] = await Promise.all([
      userIds.length > 0
        ? usersCol
            .find({ _id: { $in: userIds } }, { projection: { name: 1, image: 1 } })
            .toArray()
        : [],
      productIds.length > 0
        ? productsCol
            .find(
              { _id: { $in: productIds } },
              { projection: { name: 1, slug: 1, thumbnail: 1 } }
            )
            .toArray()
        : [],
    ]);

    const userMap = new Map(reviewUsers.map((u) => [u._id.toString(), u]));
    const prodMap = new Map(reviewProducts.map((p) => [p._id.toString(), p]));

    const recentReviews = allReviews.map((r) => {
      const u = r.user ? userMap.get(r.user.toString()) : undefined;
      const p = r.product ? prodMap.get(r.product.toString()) : undefined;
      return {
        _id: r._id.toString(),
        rating: r.rating,
        title: r.title,
        body: r.body,
        helpfulVotes: r.helpfulVotes || 0,
        isVerifiedPurchase: Boolean(r.isVerifiedPurchase),
        sentiment: r.sentiment || (r.rating >= 4 ? "positive" : r.rating <= 2 ? "negative" : "neutral"),
        status: r.status || "approved",
        createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
        user: {
          name: u?.name || "Worthly Member",
          image: u?.image || null,
        },
        product: {
          name: p?.name || "Product",
          slug: p?.slug || "",
          thumbnail: p?.thumbnail || "",
        },
      };
    });

    // Category distribution
    const catCountMap = new Map<string, number>();
    for (const p of allProducts) {
      const cid = p.category?.toString();
      if (cid) catCountMap.set(cid, (catCountMap.get(cid) || 0) + 1);
    }

    const topCategories = allCategories
      .map((c) => ({
        name: c.name,
        slug: c.slug,
        icon: c.icon || "📦",
        count: catCountMap.get(c._id.toString()) || 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const topProducts = allProducts.slice(0, 6).map((p) => ({
      _id: p._id.toString(),
      name: p.name,
      slug: p.slug,
      thumbnail: p.thumbnail,
      rating: p.ratingStats?.average || 0,
      totalReviews: p.ratingStats?.totalReviews || 0,
      price: p.priceRange?.min || null,
      currency: p.priceRange?.currency || "INR",
    }));

    return NextResponse.json({
      success: true,
      stats: {
        totalProducts,
        totalUsers,
        totalReviews,
        avgRating,
        ratingDist,
        sentimentDist,
      },
      topCategories,
      topProducts,
      recentReviews,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to load dashboard metrics.",
      },
      { status: 500 }
    );
  }
}
