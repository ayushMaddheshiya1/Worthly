import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/client";
import { getProductsCollection, getBrandsCollection } from "@/lib/db/collections";

/**
 * GET /api/intelligence/products — List products for the intelligence product picker
 */
export async function GET() {
  try {
    await connectToDatabase();

    const productsCol = await getProductsCollection();
    const brandsCol = await getBrandsCollection();

    const products = await productsCol
      .find({ isActive: true })
      .project({
        _id: 1,
        name: 1,
        slug: 1,
        brand: 1,
        thumbnail: 1,
        "priceRange.min": 1,
        "priceRange.currency": 1,
        "ratingStats.average": 1,
        "ratingStats.totalReviews": 1,
      })
      .sort({ "ratingStats.totalReviews": -1 })
      .limit(50)
      .toArray();

    // Resolve brand names
    const brandIds = [...new Set(products.map((p) => p.brand).filter(Boolean))];
    const brands = await brandsCol.find({ _id: { $in: brandIds } }).toArray();
    const brandMap = new Map(brands.map((b) => [b._id.toString(), b.name]));

    const result = products.map((p) => ({
      _id: p._id.toString(),
      name: p.name,
      slug: p.slug,
      brand: brandMap.get(p.brand?.toString() || "") || "Unknown",
      thumbnail: p.thumbnail,
      price: p.priceRange?.min || null,
      currency: p.priceRange?.currency || "INR",
      rating: p.ratingStats?.average || 0,
      totalReviews: p.ratingStats?.totalReviews || 0,
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error("Intelligence products error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch products" },
      { status: 500 }
    );
  }
}
