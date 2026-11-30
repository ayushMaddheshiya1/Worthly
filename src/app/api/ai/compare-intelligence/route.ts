import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getProductsCollection, getBrandsCollection, getCategoriesCollection } from "@/lib/db/collections";
import { getProductReviewsList } from "@/lib/db/reviews";
import {
  generateComparisonIntelligence,
  type ProductComparisonInput,
  type ProductReviewExcerpt,
} from "@/lib/ai/gemini";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    let body: { slugs?: string[]; productIds?: string[] };
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const slugs = (body.slugs || []).map((s) => s.trim()).filter(Boolean);
    const productIds = (body.productIds || []).map((id) => id.trim()).filter(Boolean);

    if (slugs.length < 2 && productIds.length < 2) {
      return NextResponse.json(
        {
          success: false,
          error: "At least 2 products are required for comparison intelligence.",
        },
        { status: 400 }
      );
    }

    const [productsCol, brandsCol, categoriesCol] = await Promise.all([
      getProductsCollection(),
      getBrandsCollection(),
      getCategoriesCollection(),
    ]);

    // Build query
    const queryConditions: Record<string, unknown>[] = [];
    if (slugs.length > 0) {
      queryConditions.push({ slug: { $in: slugs } });
    }
    if (productIds.length > 0) {
      const validObjectIds = productIds
        .filter((id) => ObjectId.isValid(id))
        .map((id) => new ObjectId(id));
      if (validObjectIds.length > 0) {
        queryConditions.push({ _id: { $in: validObjectIds } });
      }
    }

    const matchedProducts = await productsCol
      .find({
        $or: queryConditions,
        isActive: true,
      })
      .limit(4)
      .toArray();

    if (matchedProducts.length < 2) {
      return NextResponse.json(
        {
          success: false,
          error: "Could not find at least 2 active products in the database to compare.",
        },
        { status: 404 }
      );
    }

    // Resolve brands, categories, and real reviews in parallel
    const brandIds = matchedProducts.map((p) => p.brand).filter(Boolean);
    const categoryIds = matchedProducts.map((p) => p.category).filter(Boolean);

    const [brandDocs, categoryDocs] = await Promise.all([
      brandsCol.find({ _id: { $in: brandIds } }).toArray(),
      categoriesCol.find({ _id: { $in: categoryIds } }).toArray(),
    ]);

    const brandMap = new Map(brandDocs.map((b) => [b._id.toString(), b.name]));
    const categoryMap = new Map(categoryDocs.map((c) => [c._id.toString(), c.name]));

    // Fetch real reviews for each product
    const productsWithReviews = await Promise.all(
      matchedProducts.map(async (p) => {
        const reviews = await getProductReviewsList(p._id);
        const brandName = brandMap.get(p.brand?.toString()) || "Unknown Brand";
        const categoryName = categoryMap.get(p.category?.toString()) || "General";

        const reviewExcerpts: ProductReviewExcerpt[] = reviews.map((r) => ({
          rating: r.rating,
          title: r.title,
          body: r.body,
          pros: r.pros,
          cons: r.cons,
          sentiment: r.sentiment,
          isVerifiedPurchase: r.isVerifiedPurchase,
        }));

        const input: ProductComparisonInput = {
          _id: p._id.toString(),
          name: p.name,
          slug: p.slug,
          brand: brandName,
          category: categoryName,
          price: p.priceRange,
          ratingStats: p.ratingStats || {
            average: 0,
            totalReviews: 0,
            distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
          },
          specifications: (p.specifications as Record<string, string | number | boolean>) || {},
          reviews: reviewExcerpts,
        };

        return {
          productInput: input,
          fullReviews: reviews,
        };
      })
    );

    // Run AI comparison intelligence
    const intelligence = await generateComparisonIntelligence(
      productsWithReviews.map((item) => item.productInput)
    );

    // Package reviews by productId
    const reviewsByProductId: Record<string, unknown[]> = {};
    productsWithReviews.forEach((item) => {
      reviewsByProductId[item.productInput._id] = item.fullReviews;
    });

    return NextResponse.json({
      success: true,
      reviewsByProductId,
      intelligence,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[compare-intelligence API Error]:", message);

    return NextResponse.json(
      {
        success: false,
        error: "AI Comparison Intelligence is temporarily unavailable. Please retry.",
        details: message,
      },
      { status: 503 }
    );
  }
}
