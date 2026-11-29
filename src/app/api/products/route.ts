import { NextResponse } from "next/server";
import { getProductsCollection, getCategoriesCollection, getBrandsCollection } from "@/lib/db/collections";
import { SAMPLE_PRODUCTS } from "@/lib/sample-data";
import { Filter } from "mongodb";
import type { Product } from "@/types/product";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const categorySlug = searchParams.get("category");
    const searchQuery = searchParams.get("search") || searchParams.get("q") || "";
    const minPrice = searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : null;
    const maxPrice = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : null;
    const minRating = searchParams.get("minRating") ? Number(searchParams.get("minRating")) : null;
    const sort = searchParams.get("sort") || "highest_rated";
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 12)));
    const featured = searchParams.get("featured") === "true";
    const trending = searchParams.get("trending") === "true";

    try {
      const productsCol = await getProductsCollection();
      const categoriesCol = await getCategoriesCollection();
      const brandsCol = await getBrandsCollection();

      const query: Filter<Product> = { isActive: true };

      if (featured) query.isFeatured = true;
      if (trending) query.isTrending = true;

      // Filter by Category
      if (categorySlug) {
        const cat = await categoriesCol.findOne({ slug: categorySlug });
        if (cat) {
          query.category = cat._id!;
        }
      }

      // Filter by Price
      if (minPrice !== null || maxPrice !== null) {
        query["priceRange.min"] = {};
        if (minPrice !== null) query["priceRange.min"].$gte = minPrice;
        if (maxPrice !== null) query["priceRange.min"].$lte = maxPrice;
      }

      // Filter by Min Rating
      if (minRating !== null) {
        query["ratingStats.average"] = { $gte: minRating };
      }

      // Text search
      if (searchQuery) {
        query.$or = [
          { name: { $regex: searchQuery, $options: "i" } },
          { description: { $regex: searchQuery, $options: "i" } },
          { tags: { $in: [new RegExp(searchQuery, "i")] } },
        ];
      }

      // Sort
      const sortOption: Record<string, 1 | -1> = {};
      if (sort === "highest_rated") sortOption["ratingStats.average"] = -1;
      else if (sort === "most_reviewed") sortOption["ratingStats.totalReviews"] = -1;
      else if (sort === "price_asc") sortOption["priceRange.min"] = 1;
      else if (sort === "price_desc") sortOption["priceRange.min"] = -1;
      else if (sort === "newest") sortOption.createdAt = -1;
      else sortOption["ratingStats.average"] = -1;

      const total = await productsCol.countDocuments(query);
      const docs = await productsCol
        .find(query)
        .sort(sortOption)
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray();

      if (docs.length > 0) {
        // Populate brand and category names
        const populatedProducts = await Promise.all(
          docs.map(async (doc) => {
            const brand = await brandsCol.findOne({ _id: doc.brand });
            const category = await categoriesCol.findOne({ _id: doc.category });
            return {
              _id: doc._id!.toString(),
              name: doc.name,
              slug: doc.slug,
              thumbnail: doc.thumbnail,
              brand: {
                name: brand?.name || "Brand",
                slug: brand?.slug || "brand",
              },
              category: {
                name: category?.name || "Category",
                slug: category?.slug || "category",
              },
              priceRange: doc.priceRange,
              ratingStats: doc.ratingStats,
            };
          })
        );

        return NextResponse.json({
          success: true,
          products: populatedProducts,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
          },
        });
      }
    } catch {
      // Fallback below
    }

    // Fallback using SAMPLE_PRODUCTS
    let filtered = [...SAMPLE_PRODUCTS];

    if (categorySlug) {
      filtered = filtered.filter((p) => p.category.slug === categorySlug);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.brand.name.toLowerCase().includes(q)
      );
    }

    if (minRating !== null) {
      filtered = filtered.filter((p) => p.ratingStats.average >= minRating);
    }

    if (minPrice !== null) {
      filtered = filtered.filter(
        (p) => p.priceRange.min !== null && p.priceRange.min >= minPrice
      );
    }

    if (maxPrice !== null) {
      filtered = filtered.filter(
        (p) => p.priceRange.min !== null && p.priceRange.min <= maxPrice
      );
    }

    // Sort
    if (sort === "highest_rated") {
      filtered.sort((a, b) => b.ratingStats.average - a.ratingStats.average);
    } else if (sort === "most_reviewed") {
      filtered.sort((a, b) => b.ratingStats.totalReviews - a.ratingStats.totalReviews);
    } else if (sort === "price_asc") {
      filtered.sort((a, b) => (a.priceRange.min || 0) - (b.priceRange.min || 0));
    } else if (sort === "price_desc") {
      filtered.sort((a, b) => (b.priceRange.min || 0) - (a.priceRange.min || 0));
    }

    const total = filtered.length;
    const paginated = filtered.slice((page - 1) * limit, page * limit);

    return NextResponse.json({
      success: true,
      products: paginated,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { success: false, error: "Failed to fetch products", details: message },
      { status: 500 }
    );
  }
}
