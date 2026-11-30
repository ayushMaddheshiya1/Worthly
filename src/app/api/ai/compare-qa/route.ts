import { NextRequest, NextResponse } from "next/server";
import {
  getProductsCollection,
  getBrandsCollection,
  getCategoriesCollection,
} from "@/lib/db/collections";
import { getProductReviewsList } from "@/lib/db/reviews";
import {
  answerComparisonQuestion,
  type ProductComparisonInput,
  type ProductReviewExcerpt,
} from "@/lib/ai/gemini";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    let body: { slugs?: string[]; question?: string };
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid request body." },
        { status: 400 }
      );
    }

    const slugs = (body.slugs || []).map((s) => s.trim()).filter(Boolean).slice(0, 4);
    const question = (body.question || "").trim();

    if (slugs.length < 2) {
      return NextResponse.json(
        { success: false, error: "At least 2 products are required." },
        { status: 400 }
      );
    }

    if (question.length < 3 || question.length > 300) {
      return NextResponse.json(
        { success: false, error: "Question must be between 3 and 300 characters." },
        { status: 400 }
      );
    }

    const [productsCol, brandsCol, categoriesCol] = await Promise.all([
      getProductsCollection(),
      getBrandsCollection(),
      getCategoriesCollection(),
    ]);

    const matched = await productsCol
      .find({ slug: { $in: slugs }, isActive: true })
      .limit(4)
      .toArray();

    if (matched.length < 2) {
      return NextResponse.json(
        { success: false, error: "Could not find compared products." },
        { status: 404 }
      );
    }

    const [brandDocs, categoryDocs] = await Promise.all([
      brandsCol.find({ _id: { $in: matched.map((p) => p.brand).filter(Boolean) } }).toArray(),
      categoriesCol
        .find({ _id: { $in: matched.map((p) => p.category).filter(Boolean) } })
        .toArray(),
    ]);

    const brandMap = new Map(brandDocs.map((b) => [b._id.toString(), b.name]));
    const catMap = new Map(categoryDocs.map((c) => [c._id.toString(), c.name]));

    const inputs: ProductComparisonInput[] = await Promise.all(
      matched.map(async (p) => {
        const reviews = await getProductReviewsList(p._id);
        const excerpts: ProductReviewExcerpt[] = reviews.map((r) => ({
          rating: r.rating,
          title: r.title,
          body: r.body,
          pros: r.pros,
          cons: r.cons,
          sentiment: r.sentiment,
          isVerifiedPurchase: r.isVerifiedPurchase,
        }));
        return {
          _id: p._id.toString(),
          name: p.name,
          slug: p.slug,
          brand: brandMap.get(p.brand?.toString()) || "Unknown Brand",
          category: catMap.get(p.category?.toString()) || "General",
          price: p.priceRange,
          ratingStats: p.ratingStats || {
            average: 0,
            totalReviews: 0,
            distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
          },
          specifications: (p.specifications as Record<string, string | number | boolean>) || {},
          reviews: excerpts,
        };
      })
    );

    const answer = await answerComparisonQuestion(inputs, question);

    return NextResponse.json({ success: true, answer });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to answer comparison question.",
      },
      { status: 503 }
    );
  }
}
