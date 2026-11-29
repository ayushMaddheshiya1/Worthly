import { Collection } from "mongodb";
import { getDb } from "./client";
import type { User } from "@/types/user";
import type { Product } from "@/types/product";
import type { Category } from "@/types/category";
import type { Review } from "@/types/review";
import type { Brand } from "@/types/brand";
import type { AffiliateClick } from "@/types/affiliate";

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
    await products.createIndex({ isFeatured: 1, isTrending: 1 });
    await products.createIndex({ name: "text", description: "text" });

    const categories = await getCategoriesCollection();
    await categories.createIndex({ slug: 1 }, { unique: true });

    const reviews = await getReviewsCollection();
    await reviews.createIndex({ product: 1, createdAt: -1 });
    await reviews.createIndex({ user: 1, product: 1 }, { unique: true });
    await reviews.createIndex({ status: 1 });

    const saved = await getSavedProductsCollection();
    await saved.createIndex({ userId: 1, productId: 1 }, { unique: true });

    console.log("MongoDB indexes successfully created and validated.");
  } catch (err) {
    console.warn("Index creation skipped or deferred:", err);
  }
}
