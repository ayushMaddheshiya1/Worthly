import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/client";
import {
  getProductsCollection,
  getPriceHistoryCollection,
  getPriceChangeLogsCollection,
} from "@/lib/db/collections";
import { ObjectId } from "mongodb";
import { generateMarketInsight } from "@/lib/ai/gemini";

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const { productId } = await request.json();

    if (!productId) {
      return NextResponse.json(
        { error: "productId is required" },
        { status: 400 }
      );
    }

    let objectId: ObjectId;
    try {
      objectId = new ObjectId(productId);
    } catch {
      return NextResponse.json(
        { error: "Invalid productId" },
        { status: 400 }
      );
    }

    const productsCol = await getProductsCollection();
    const product = await productsCol.findOne({ _id: objectId });
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Gather market data for AI
    const priceHistoryCol = await getPriceHistoryCollection();
    const changeLogsCol = await getPriceChangeLogsCollection();

    const latestPrices = await priceHistoryCol
      .aggregate<{ _id: string; competitorName: string; price: number }>([
        { $match: { productId: objectId } },
        { $sort: { recordedAt: -1 } },
        {
          $group: {
            _id: "$competitorName",
            competitorName: { $first: "$competitorName" },
            price: { $first: "$price" },
          },
        },
      ])
      .toArray();

    const recentChanges = await changeLogsCol
      .find({ productId: objectId })
      .sort({ detectedAt: -1 })
      .limit(20)
      .toArray();

    const marketData = {
      productName: product.name || "",
      yourPrice: product.priceRange?.min || null,
      currency: product.priceRange?.currency || "INR",
      rating: product.ratingStats?.average || 0,
      totalReviews: product.ratingStats?.totalReviews || 0,
      competitorPrices: latestPrices.map((p) => ({
        name: p.competitorName,
        price: p.price,
      })),
      recentChanges: recentChanges.slice(0, 10).map((c) => ({
        competitor: c.competitorName,
        type: c.changeType,
        oldPrice: c.oldPrice,
        newPrice: c.newPrice,
        percentChange: c.percentChange,
      })),
    };

    const insight = await generateMarketInsight(marketData);

    return NextResponse.json({ insight });
  } catch (error) {
    console.error("Market insight error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to generate insight",
      },
      { status: 500 }
    );
  }
}
