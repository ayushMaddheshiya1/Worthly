import { Filter, ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import {
  getBrandsCollection,
  getCategoriesCollection,
  getProductsCollection,
  getReviewsCollection,
  getUsersCollection,
} from "./collections";
import {
  escapeRegex,
  type ProductListQueryInput,
  type ProductSortOption,
} from "@/lib/validations/product";
import type {
  AISummary,
  PriceRange,
  Product,
  ProductCard,
  RatingStats,
} from "@/types/product";
import { IPHONE_16_PRO_MAX_IMAGE } from "@/lib/constants";

export interface ProductComparisonItem extends ProductCard {
  description: string;
  specifications: Record<string, string | number | boolean>;
  aiSummary: AISummary;
  viewCount: number;
}

export interface ProductReviewDTO {
  _id: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  body: string;
  pros: string[];
  cons: string[];
  images: string[];
  helpfulVotes: number;
  isVerifiedPurchase: boolean;
  sentiment: "positive" | "neutral" | "negative" | null;
  createdAt: string;
  user: {
    _id: string;
    name: string;
    image: string | null;
  };
}

export interface ProductDetailDTO extends ProductComparisonItem {
  images: string[];
  tags: string[];
  brand: {
    _id: string;
    name: string;
    slug: string;
    logo?: string | null;
  };
  category: {
    _id: string;
    name: string;
    slug: string;
  };
  createdAt: string;
  updatedAt: string;
  reviews: ProductReviewDTO[];
  relatedProducts: ProductCard[];
}

export interface CategorySummaryDTO {
  _id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  image: string | null;
  productCount: number;
}

export interface BrandSummaryDTO {
  _id: string;
  name: string;
  slug: string;
}

function getSortOrder(sort: ProductSortOption): Record<string, 1 | -1> {
  switch (sort) {
    case "rating":
    case "rating_desc":
    case "highest_rated":
      return { "ratingStats.average": -1, "ratingStats.totalReviews": -1 };
    case "reviews_desc":
    case "most_reviewed":
      return { "ratingStats.totalReviews": -1, "ratingStats.average": -1 };
    case "popular":
      return { viewCount: -1, "ratingStats.average": -1 };
    case "price_asc":
      return { "priceRange.min": 1 };
    case "price_desc":
      return { "priceRange.min": -1 };
    case "newest":
      return { createdAt: -1 };
    default:
      return { "ratingStats.average": -1 };
  }
}

async function populateBrandAndCategoryMaps(docs: Product[]) {
  const brandIds = Array.from(
    new Set(docs.map((d) => d.brand?.toString()).filter(Boolean))
  ).map((id) => new ObjectId(id));

  const categoryIds = Array.from(
    new Set(docs.map((d) => d.category?.toString()).filter(Boolean))
  ).map((id) => new ObjectId(id));

  const [brandsCol, categoriesCol] = await Promise.all([
    getBrandsCollection(),
    getCategoriesCollection(),
  ]);

  const [brands, categories] = await Promise.all([
    brandIds.length > 0
      ? brandsCol
          .find({ _id: { $in: brandIds } }, { projection: { name: 1, slug: 1, logo: 1 } })
          .toArray()
      : [],
    categoryIds.length > 0
      ? categoriesCol
          .find({ _id: { $in: categoryIds } }, { projection: { name: 1, slug: 1 } })
          .toArray()
      : [],
  ]);

  const brandMap = new Map(brands.map((b) => [b._id!.toString(), b]));
  const categoryMap = new Map(categories.map((c) => [c._id!.toString(), c]));

  return { brandMap, categoryMap };
}

function serializeProductCard(
  doc: Product,
  brandMap: Map<string, { name: string; slug: string }>,
  categoryMap: Map<string, { name: string; slug: string }>
): ProductCard {
  const brand = doc.brand ? brandMap.get(doc.brand.toString()) : undefined;
  const category = doc.category ? categoryMap.get(doc.category.toString()) : undefined;

  return {
    _id: doc._id!.toString(),
    name: doc.name,
    slug: doc.slug,
    thumbnail: doc.slug === "apple-iphone-16-pro-max"
      ? IPHONE_16_PRO_MAX_IMAGE
      : doc.thumbnail,
    brand: {
      name: brand?.name || "Brand",
      slug: brand?.slug || "brand",
    },
    category: {
      name: category?.name || "Category",
      slug: category?.slug || "category",
    },
    priceRange: doc.priceRange as PriceRange,
    ratingStats: doc.ratingStats as RatingStats,
    isFeatured: Boolean(doc.isFeatured),
    isTrending: Boolean(doc.isTrending),
  };
}

export async function queryProducts(
  params: Partial<ProductListQueryInput> & { includeDetails?: boolean }
) {
  const page = params.page ?? 1;
  const limit = params.limit ?? 12;
  const sort = params.sort ?? "rating_desc";

  const [productsCol, categoriesCol, brandsCol] = await Promise.all([
    getProductsCollection(),
    getCategoriesCollection(),
    getBrandsCollection(),
  ]);

  const query: Filter<Product> = { isActive: true };

  if (params.featured !== undefined) {
    query.isFeatured = params.featured;
  }
  if (params.trending !== undefined) {
    query.isTrending = params.trending;
  }

  if (params.slugs && params.slugs.length > 0) {
    query.slug = { $in: params.slugs };
  }

  if (params.category) {
    const cat = await categoriesCol.findOne(
      { slug: params.category, isActive: true },
      { projection: { _id: 1 } }
    );
    if (!cat?._id) {
      return {
        items: [],
        pagination: { page, limit, total: 0, totalPages: 0 },
      };
    }
    query.category = cat._id;
  }

  if (params.brand) {
    const brand = await brandsCol.findOne(
      { slug: params.brand },
      { projection: { _id: 1 } }
    );
    if (!brand?._id) {
      return {
        items: [],
        pagination: { page, limit, total: 0, totalPages: 0 },
      };
    }
    query.brand = brand._id;
  }

  if (params.minPrice !== undefined || params.maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};
    if (params.minPrice !== undefined) priceFilter.$gte = params.minPrice;
    if (params.maxPrice !== undefined) priceFilter.$lte = params.maxPrice;
    query["priceRange.min"] = priceFilter;
  }

  if (params.minRating !== undefined || params.maxRating !== undefined) {
    const ratingFilter: Record<string, number> = {};
    if (params.minRating !== undefined) ratingFilter.$gte = params.minRating;
    if (params.maxRating !== undefined) ratingFilter.$lte = params.maxRating;
    query["ratingStats.average"] = ratingFilter;
  }

  if (params.search) {
    const safePattern = escapeRegex(params.search);
    const regex = new RegExp(safePattern, "i");
    query.$or = [
      { name: { $regex: regex } },
      { description: { $regex: regex } },
      { tags: { $in: [regex] } },
    ];
  }

  const sortOrder = getSortOrder(sort);
  const [total, docs] = await Promise.all([
    productsCol.countDocuments(query),
    productsCol
      .find(query)
      .sort(sortOrder)
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
  ]);

  if (docs.length === 0) {
    return {
      items: [],
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  const { brandMap, categoryMap } = await populateBrandAndCategoryMaps(docs);
  const includeDetails = Boolean(params.includeDetails || params.slugs?.length);

  const items = docs.map((doc) => {
    const card = serializeProductCard(doc, brandMap, categoryMap);
    if (!includeDetails) return card;

    const detailed: ProductComparisonItem = {
      ...card,
      description: doc.description,
      specifications: doc.specifications || {},
      aiSummary: doc.aiSummary || {
        summary: null,
        pros: [],
        cons: [],
        sentiment: null,
        lastGeneratedAt: null,
      },
      viewCount: doc.viewCount ?? 0,
    };
    return detailed;
  });

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getProductDetailBySlug(
  slug: string
): Promise<ProductDetailDTO | null> {
  const [productsCol, brandsCol, categoriesCol, reviewsCol, usersCol] =
    await Promise.all([
      getProductsCollection(),
      getBrandsCollection(),
      getCategoriesCollection(),
      getReviewsCollection(),
      getUsersCollection(),
    ]);

  const product = await productsCol.findOne({ slug, isActive: true });
  if (!product || !product._id) {
    return null;
  }

  const [brandDoc, categoryDoc, reviewDocs, relatedDocs] = await Promise.all([
    brandsCol.findOne(
      { _id: product.brand },
      { projection: { name: 1, slug: 1, logo: 1 } }
    ),
    categoriesCol.findOne(
      { _id: product.category },
      { projection: { name: 1, slug: 1 } }
    ),
    reviewsCol
      .find({ product: product._id, status: "approved" })
      .sort({ helpfulVotes: -1, createdAt: -1 })
      .limit(20)
      .toArray(),
    productsCol
      .find({
        category: product.category,
        _id: { $ne: product._id },
        isActive: true,
      })
      .sort({ "ratingStats.average": -1 })
      .limit(3)
      .toArray(),
  ]);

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

  const reviews: ProductReviewDTO[] = reviewDocs.map((rev) => {
    const reviewer = rev.user ? reviewerMap.get(rev.user.toString()) : undefined;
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
      createdAt: rev.createdAt ? rev.createdAt.toISOString() : new Date().toISOString(),
      user: {
        _id: reviewer?._id?.toString() || rev.user?.toString() || "user",
        name: reviewer?.name || "Worthly Member",
        image: reviewer?.image || null,
      },
    };
  });

  const { brandMap: relBrandMap, categoryMap: relCatMap } =
    relatedDocs.length > 0
      ? await populateBrandAndCategoryMaps(relatedDocs)
      : { brandMap: new Map(), categoryMap: new Map() };

  const relatedProducts = relatedDocs.map((doc) =>
    serializeProductCard(doc, relBrandMap, relCatMap)
  );

  return {
    _id: product._id.toString(),
    name: product.name,
    slug: product.slug,
    description: product.description,
    thumbnail: product.slug === "apple-iphone-16-pro-max"
      ? IPHONE_16_PRO_MAX_IMAGE
      : product.thumbnail,
    images: product.slug === "apple-iphone-16-pro-max"
      ? [IPHONE_16_PRO_MAX_IMAGE]
      : product.images || [],
    specifications: product.specifications || {},
    tags: product.tags || [],
    priceRange: product.priceRange,
    ratingStats: product.ratingStats,
    aiSummary: product.aiSummary || {
      summary: null,
      pros: [],
      cons: [],
      sentiment: null,
      lastGeneratedAt: null,
    },
    isFeatured: Boolean(product.isFeatured),
    isTrending: Boolean(product.isTrending),
    viewCount: product.viewCount ?? 0,
    brand: {
      _id: brandDoc?._id?.toString() || product.brand.toString(),
      name: brandDoc?.name || "Brand",
      slug: brandDoc?.slug || "brand",
      logo: brandDoc?.logo || null,
    },
    category: {
      _id: categoryDoc?._id?.toString() || product.category.toString(),
      name: categoryDoc?.name || "Category",
      slug: categoryDoc?.slug || "category",
    },
    createdAt: product.createdAt
      ? product.createdAt.toISOString()
      : new Date().toISOString(),
    updatedAt: product.updatedAt
      ? product.updatedAt.toISOString()
      : new Date().toISOString(),
    reviews,
    relatedProducts,
  };
}

export async function getCategoriesWithCounts(): Promise<CategorySummaryDTO[]> {
  const [categoriesCol, productsCol] = await Promise.all([
    getCategoriesCollection(),
    getProductsCollection(),
  ]);

  const [dbCategories, counts] = await Promise.all([
    categoriesCol
      .find({ isActive: true })
      .sort({ sortOrder: 1, name: 1 })
      .toArray(),
    productsCol
      .aggregate<{ _id: ObjectId; count: number }>([
        { $match: { isActive: true } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
      ])
      .toArray(),
  ]);

  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

  return dbCategories.map((cat) => ({
    _id: cat._id!.toString(),
    name: cat.name,
    slug: cat.slug,
    description: cat.description,
    icon: cat.icon,
    image: cat.image || null,
    productCount: countMap.get(cat._id!.toString()) ?? 0,
  }));
}

export function handleProductApiError(
  err: unknown,
  routeLabel: string,
  fallbackMessage: string
): NextResponse {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`[${routeLabel} Error]:`, message);

  const isDbError =
    message.includes("Database") ||
    message.includes("ECONNREFUSED") ||
    message.includes("timed out") ||
    message.includes("connect");

  return NextResponse.json(
    {
      success: false,
      message: isDbError
        ? "Database connection unavailable. Please verify MONGODB_URI in .env.local."
        : fallbackMessage,
    },
    { status: isDbError ? 503 : 500 }
  );
}

export async function getBrandsList(): Promise<BrandSummaryDTO[]> {
  const brandsCol = await getBrandsCollection();
  const brands = await brandsCol
    .find({}, { projection: { name: 1, slug: 1 } })
    .sort({ name: 1 })
    .toArray();

  const uniqueBrands = new Map<string, BrandSummaryDTO>();
  for (const brand of brands) {
    const slug = brand.slug?.trim();
    if (!slug || uniqueBrands.has(slug.toLowerCase())) continue;

    uniqueBrands.set(slug.toLowerCase(), {
      _id: brand._id!.toString(),
      name: brand.name,
      slug,
    });
  }

  return [...uniqueBrands.values()];
}
