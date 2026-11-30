import { Collection } from "mongodb";
import { getDb } from "./client";
import type { User } from "@/types/user";
import type { Product } from "@/types/product";
import type { Category } from "@/types/category";
import type { Review } from "@/types/review";
import type { Brand } from "@/types/brand";
import type { AffiliateClick } from "@/types/affiliate";
import type {
  Competitor,
  PriceHistoryRecord,
  PriceChangeLog,
} from "@/types/intelligence";

export async function getUsersCollection(): Promise<Collection<User>> {
  const db = await getDb();
  return db.collection<User>("users");
}

export async function getProductsCollection(): Promise<Collection<Product>> {
  const db = await getDb();
  return db.collection<Product>("products");
}

export async function getCategoriesCollection(): Promise<Collection<Category>> {
  const db = await getDb();
  return db.collection<Category>("categories");
}

export async function getReviewsCollection(): Promise<Collection<Review>> {
  const db = await getDb();
  return db.collection<Review>("reviews");
}

export async function getBrandsCollection(): Promise<Collection<Brand>> {
  const db = await getDb();
  return db.collection<Brand>("brands");
}

export async function getAffiliateClicksCollection(): Promise<Collection<AffiliateClick>> {
  const db = await getDb();
  return db.collection<AffiliateClick>("affiliate_clicks");
}

export async function getReportsCollection(): Promise<Collection<Record<string, unknown>>> {
  const db = await getDb();
  return db.collection("reports");
}

export async function getSavedProductsCollection(): Promise<Collection<{ userId: string; productId: string; addedAt: Date }>> {
  const db = await getDb();
  return db.collection("saved_products");
}

export async function getCompetitorsCollection(): Promise<Collection<Competitor>> {
  const db = await getDb();
  return db.collection<Competitor>("competitors");
}

export async function getPriceHistoryCollection(): Promise<Collection<PriceHistoryRecord>> {
  const db = await getDb();
  return db.collection<PriceHistoryRecord>("price_history");
}

export async function getPriceChangeLogsCollection(): Promise<Collection<PriceChangeLog>> {
  const db = await getDb();
  return db.collection<PriceChangeLog>("price_change_logs");
}

export interface AdminLoginLogDoc {
  _id?: import("mongodb").ObjectId;
  userId: string;
  email: string;
  adminRole: import("@/types/admin").AdminRole | null;
  ip: string;
  userAgent: string;
  action: "login" | "logout" | "failed";
  failReason?: string | null;
  createdAt: Date;
}

export async function getAdminLoginLogsCollection(): Promise<Collection<AdminLoginLogDoc>> {
  const db = await getDb();
  return db.collection<AdminLoginLogDoc>("admin_login_logs");
}

/**
 * Ensures optimal database indexes are built for fast lookups and unique constraints.
 */
export async function ensureDatabaseIndexes(): Promise<void> {
  try {
    const users = await getUsersCollection();
    await users.createIndex({ email: 1 }, { unique: true });

    const products = await getProductsCollection();
    await products.createIndex({ slug: 1 }, { unique: true });
    await products.createIndex({ category: 1 });
    await products.createIndex({ brand: 1 });
    await products.createIndex({ "ratingStats.average": -1 });
    await products.createIndex({ "ratingStats.totalReviews": -1 });
    await products.createIndex({ viewCount: -1 });
    await products.createIndex({ "priceRange.min": 1 });
    await products.createIndex({ createdAt: -1 });
    await products.createIndex({ isFeatured: 1, isTrending: 1 });
    await products.createIndex({ name: "text", description: "text" });

    const categories = await getCategoriesCollection();
    await categories.createIndex({ slug: 1 }, { unique: true });

    const brands = await getBrandsCollection();
    await brands.createIndex({ slug: 1 }, { unique: true });

    const reviews = await getReviewsCollection();
    await reviews.createIndex({ product: 1, createdAt: -1 });
    await reviews.createIndex({ user: 1, product: 1 }, { unique: true });
    await reviews.createIndex({ status: 1 });

    const saved = await getSavedProductsCollection();
    await saved.createIndex({ userId: 1, productId: 1 }, { unique: true });

    const competitors = await getCompetitorsCollection();
    await competitors.createIndex({ slug: 1 }, { unique: true });
    await competitors.createIndex({ isActive: 1 });

    const priceHistory = await getPriceHistoryCollection();
    await priceHistory.createIndex({ productId: 1, recordedAt: -1 });
    await priceHistory.createIndex({ productId: 1, competitorId: 1, recordedAt: -1 });

    const changeLogs = await getPriceChangeLogsCollection();
    await changeLogs.createIndex({ productId: 1, detectedAt: -1 });

    const adminLoginLogs = await getAdminLoginLogsCollection();
    await adminLoginLogs.createIndex({ createdAt: -1 });
    await adminLoginLogs.createIndex({ userId: 1, createdAt: -1 });

    console.log("MongoDB indexes successfully created and validated.");
  } catch (err) {
    console.warn("Index creation skipped or deferred:", err);
  }
}
