"use server";

import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/client";
import { ObjectId } from "mongodb";

export async function GET() {
  const db = await getDb();
  const [productCount, reviewCount, userCount, adminLogCount] = await Promise.all([
    db.collection("products").estimatedDocumentCount(),
    db.collection("reviews").estimatedDocumentCount(),
    db.collection("users").estimatedDocumentCount(),
    db.collection("admins").estimatedDocumentCount(),
  ]);

  // Example aggregations for verified/suspicious/pending AI analysis etc.
  const verifiedReviews = await db.collection("reviews").countDocuments({ verified: true });
  const suspiciousReviews = await db.collection("reviews").countDocuments({ suspicious: true });
  const pendingReviews = await db.collection("reviews").countDocuments({ status: "pending" });
  const aiAnalyses = await db.collection("aiUsage").estimatedDocumentCount();
  const productComparisons = await db.collection("comparisons").estimatedDocumentCount();

  const payload = {
    totalProducts: productCount,
    totalReviews: reviewCount,
    totalUsers: userCount,
    totalAdmins: adminLogCount,
    verifiedReviews,
    suspiciousReviews,
    pendingReviews,
    aiAnalyses,
    productComparisons,
  };

  return NextResponse.json(payload);
}
