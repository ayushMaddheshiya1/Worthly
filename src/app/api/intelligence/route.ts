import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/client";
import {
  getProductsCollection,
  getCompetitorsCollection,
  getPriceHistoryCollection,
  getPriceChangeLogsCollection,
  getBrandsCollection,
  getCategoriesCollection,
} from "@/lib/db/collections";
import { ObjectId } from "mongodb";
import type {
  PriceGapCard,
  IntelligenceOverview,
  PriceHistoryResponse,
  PriceHistoryPoint,
  ChangeLogResponse,
  ChangeLogEntry,
  CompetitorProfile,
  CompetitiveAdvantage,
} from "@/types/intelligence";

/* ------------------------------------------------------------------ */
/*  GET /api/intelligence?productId=...&view=overview|price-history    */
/*          |change-log|competitors|competitive-advantage              */
/* ------------------------------------------------------------------ */
export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");
    const view = searchParams.get("view") || "overview";
    const days = parseInt(searchParams.get("days") || "14", 10);

    if (!productId) {
      return NextResponse.json(
        { error: "productId query parameter is required" },
        { status: 400 }
      );
    }

    let objectId: ObjectId;
    try {
      objectId = new ObjectId(productId);
    } catch {
      return NextResponse.json(
        { error: "Invalid productId format" },
        { status: 400 }
      );
    }

    switch (view) {
      case "overview":
        return NextResponse.json(await getOverview(objectId));
      case "price-history":
        return NextResponse.json(await getPriceHistory(objectId, days));
      case "change-log":
        return NextResponse.json(await getChangeLog(objectId));
      case "competitors":
        return NextResponse.json(await getCompetitorProfiles(objectId));
      case "competitive-advantage":
        return NextResponse.json(await getCompetitiveAdvantage(objectId));
      default:
        return NextResponse.json(
          { error: `Unknown view: ${view}` },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error("Intelligence API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}

/* ------------------------------------------------------------------ */
/*  Overview                                                           */
/* ------------------------------------------------------------------ */
async function getOverview(productId: ObjectId): Promise<IntelligenceOverview> {
  const productsCol = await getProductsCollection();
  const brandsCol = await getBrandsCollection();
  const categoriesCol = await getCategoriesCollection();
  const priceHistoryCol = await getPriceHistoryCollection();
  const competitorsCol = await getCompetitorsCollection();

  const product = await productsCol.findOne({ _id: productId });
  if (!product) throw new Error("Product not found");

  const brand = product.brand ? await brandsCol.findOne({ _id: product.brand }) : null;
  const category = product.category
    ? await categoriesCol.findOne({ _id: product.category })
    : null;

  const yourPrice = product.priceRange?.min || null;
  const currency = product.priceRange?.currency || "INR";

  // Get latest prices from each competitor
  const latestPrices = await priceHistoryCol
    .aggregate<{ _id: string; competitorName: string; price: number; inStock: boolean }>([
      { $match: { productId } },
      { $sort: { recordedAt: -1 } },
      {
        $group: {
          _id: "$competitorName",
          competitorName: { $first: "$competitorName" },
          price: { $first: "$price" },
          inStock: { $first: "$inStock" },
        },
      },
    ])
    .toArray();

  const inStockPrices = latestPrices.filter((p) => p.inStock).map((p) => p.price);

  const marketLow = inStockPrices.length > 0 ? Math.min(...inStockPrices) : null;
  const marketAvg =
    inStockPrices.length > 0
      ? Math.round(inStockPrices.reduce((a, b) => a + b, 0) / inStockPrices.length)
      : null;

  const lowestCompetitor = latestPrices.find((p) => p.price === marketLow);

  // Your position (rank from lowest price)
  const sortedPrices = [...inStockPrices].sort((a, b) => a - b);
  const yourPosition = yourPrice ? sortedPrices.indexOf(yourPrice) + 1 || sortedPrices.length : null;

  // Changes today
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const changeLogsCol = await getPriceChangeLogsCollection();
  const todayChanges = await changeLogsCol
    .find({ productId, detectedAt: { $gte: todayStart } })
    .toArray();

  const priceChangesToday = todayChanges.filter(
    (c) => c.changeType === "price_increase" || c.changeType === "price_decrease"
  ).length;
  const stockChangesToday = todayChanges.filter(
    (c) => c.changeType === "stock_in" || c.changeType === "stock_out"
  ).length;

  const competitorCount = await competitorsCol.countDocuments({ isActive: true });
  const retailerCount = latestPrices.length;

  // Build price gap cards
  const cards: PriceGapCard[] = [];

  // Card 1: Your Price
  cards.push({
    label: "Your Price",
    value: yourPrice ? `₹${yourPrice.toLocaleString("en-IN")}` : "N/A",
    subLabel: "worthly.com",
    badge:
      yourPrice && marketAvg
        ? `${yourPrice <= marketAvg ? "-" : "+"}${Math.abs(
            Math.round(((yourPrice - marketAvg) / marketAvg) * 100 * 10) / 10
          )}%`
        : "—",
    badgeType: yourPrice && marketAvg && yourPrice <= marketAvg ? "positive" : "negative",
    icon: "Tag",
  });

  // Card 2: Market Low
  cards.push({
    label: "Market Low",
    value: marketLow ? `₹${marketLow.toLocaleString("en-IN")}` : "N/A",
    subLabel: lowestCompetitor?.competitorName || "—",
    badge:
      marketLow && yourPrice
        ? `${Math.round(((marketLow - yourPrice) / yourPrice) * 100 * 10) / 10}%`
        : "—",
    badgeType:
      marketLow && yourPrice && marketLow < yourPrice ? "negative" : "positive",
    icon: "TrendingDown",
  });

  // Card 3: Market Average
  cards.push({
    label: "Market Average",
    value: marketAvg ? `₹${marketAvg.toLocaleString("en-IN")}` : "N/A",
    subLabel: `Across ${retailerCount} retailers`,
    badge: "—",
    badgeType: "neutral",
    icon: "BarChart3",
  });

  // Card 4: Your Position
  cards.push({
    label: "Your Position",
    value: yourPosition ? `#${yourPosition} of ${sortedPrices.length}` : "N/A",
    subLabel:
      yourPrice && marketLow
        ? `₹${(yourPrice - marketLow).toLocaleString("en-IN")} above low`
        : "—",
    badge: yourPosition === 1 ? "Lowest" : yourPosition && yourPosition <= 2 ? "Top 2" : "—",
    badgeType: yourPosition === 1 ? "positive" : "neutral",
    icon: "Trophy",
  });

  // Card 5: Changes Today
  cards.push({
    label: "Changes Today",
    value: `${todayChanges.length}`,
    subLabel: `${priceChangesToday} price & ${stockChangesToday} stock`,
    badge: todayChanges.length > 0 ? "Active" : "Quiet",
    badgeType: todayChanges.length > 0 ? "negative" : "neutral",
    icon: "Activity",
  });

  return {
    product: {
      id: productId.toString(),
      name: product.name || "",
      slug: product.slug || "",
      brand: brand?.name || "Unknown",
      category: category?.name || "Unknown",
      thumbnail: product.thumbnail || "",
      sku: productId.toString().slice(-6).toUpperCase(),
      yourPrice,
      currency,
    },
    priceGapCards: cards,
    competitorCount,
    retailerCount,
    hasAlternatives: true,
  };
}

/* ------------------------------------------------------------------ */
/*  Price History                                                      */
/* ------------------------------------------------------------------ */
async function getPriceHistory(
  productId: ObjectId,
  days: number
): Promise<PriceHistoryResponse> {
  const productsCol = await getProductsCollection();
  const priceHistoryCol = await getPriceHistoryCollection();

  const product = await productsCol.findOne({ _id: productId });
  if (!product) throw new Error("Product not found");

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  startDate.setHours(0, 0, 0, 0);

  const records = await priceHistoryCol
    .find({ productId, recordedAt: { $gte: startDate } })
    .sort({ recordedAt: 1 })
    .toArray();

  // Group by date, then by competitor
  const dateMap = new Map<string, Record<string, number>>();
  const competitorSet = new Set<string>();

  for (const rec of records) {
    const dateKey = rec.recordedAt.toISOString().split("T")[0];
    competitorSet.add(rec.competitorName);

    if (!dateMap.has(dateKey)) {
      dateMap.set(dateKey, {});
    }
    const entry = dateMap.get(dateKey)!;
    entry[rec.competitorName] = rec.price;
  }

  const dataPoints: PriceHistoryPoint[] = [];
  for (const [date, prices] of dateMap) {
    dataPoints.push({ date, prices });
  }

  return {
    productName: product.name || "",
    period: `Last ${days} Days`,
    dataPoints,
    competitors: Array.from(competitorSet),
  };
}

/* ------------------------------------------------------------------ */
/*  Change Log                                                         */
/* ------------------------------------------------------------------ */
async function getChangeLog(productId: ObjectId): Promise<ChangeLogResponse> {
  const changeLogsCol = await getPriceChangeLogsCollection();

  const logs = await changeLogsCol
    .find({ productId })
    .sort({ detectedAt: -1 })
    .limit(50)
    .toArray();

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayLogs = logs.filter((l) => l.detectedAt >= todayStart);

  const entries: ChangeLogEntry[] = logs.map((l) => ({
    id: l._id?.toString() || "",
    competitorName: l.competitorName,
    changeType: l.changeType,
    oldPrice: l.oldPrice,
    newPrice: l.newPrice,
    difference: l.difference,
    percentChange: l.percentChange,
    detectedAt: l.detectedAt.toISOString(),
  }));

  return {
    entries,
    totalChangesToday: todayLogs.length,
    priceChanges: todayLogs.filter(
      (l) => l.changeType === "price_increase" || l.changeType === "price_decrease"
    ).length,
    stockChanges: todayLogs.filter(
      (l) => l.changeType === "stock_in" || l.changeType === "stock_out"
    ).length,
  };
}

/* ------------------------------------------------------------------ */
/*  Competitor Profiles                                                */
/* ------------------------------------------------------------------ */
async function getCompetitorProfiles(
  productId: ObjectId
): Promise<CompetitorProfile[]> {
  const productsCol = await getProductsCollection();
  const priceHistoryCol = await getPriceHistoryCollection();
  const competitorsCol = await getCompetitorsCollection();

  const product = await productsCol.findOne({ _id: productId });
  if (!product) throw new Error("Product not found");

  const yourPrice = product.priceRange?.min || null;

  const competitors = await competitorsCol.find({ isActive: true }).toArray();

  const profiles: CompetitorProfile[] = [];

  for (const comp of competitors) {
    const latestPrice = await priceHistoryCol
      .findOne(
        { productId, competitorName: comp.name },
        { sort: { recordedAt: -1 } }
      );

    const priceDiff =
      latestPrice && yourPrice
        ? Math.round(((latestPrice.price - yourPrice) / yourPrice) * 100 * 10) / 10
        : null;

    profiles.push({
      id: comp._id?.toString() || "",
      name: comp.name,
      slug: comp.slug,
      website: comp.website,
      logo: comp.logo,
      currentPrice: latestPrice?.price || null,
      currency: latestPrice?.currency || "INR",
      inStock: latestPrice?.inStock ?? false,
      priceDiffFromYou: priceDiff,
      lastUpdated: latestPrice?.recordedAt?.toISOString() || new Date().toISOString(),
    });
  }

  return profiles;
}

/* ------------------------------------------------------------------ */
/*  Competitive Advantage                                              */
/* ------------------------------------------------------------------ */
async function getCompetitiveAdvantage(
  productId: ObjectId
): Promise<CompetitiveAdvantage> {
  const productsCol = await getProductsCollection();
  const priceHistoryCol = await getPriceHistoryCollection();

  const product = await productsCol.findOne({ _id: productId });
  if (!product) throw new Error("Product not found");

  const yourPrice = product.priceRange?.min || 0;

  // Get latest prices
  const latestPrices = await priceHistoryCol
    .aggregate<{ price: number }>([
      { $match: { productId } },
      { $sort: { recordedAt: -1 } },
      {
        $group: {
          _id: "$competitorName",
          price: { $first: "$price" },
        },
      },
    ])
    .toArray();

  const allPrices = latestPrices.map((p) => p.price);
  const marketAvg =
    allPrices.length > 0
      ? Math.round(allPrices.reduce((a, b) => a + b, 0) / allPrices.length)
      : yourPrice;
  const marketLow = allPrices.length > 0 ? Math.min(...allPrices) : yourPrice;
  const marketHigh = allPrices.length > 0 ? Math.max(...allPrices) : yourPrice;

  const sortedPrices = [...allPrices].sort((a, b) => a - b);
  const position = sortedPrices.indexOf(yourPrice) + 1 || sortedPrices.length;

  const advantages: string[] = [];
  const disadvantages: string[] = [];

  if (yourPrice <= marketLow) {
    advantages.push("You have the lowest price in the market");
  } else if (yourPrice < marketAvg) {
    advantages.push("Your price is below market average");
  }

  if (yourPrice > marketAvg) {
    disadvantages.push(`Your price is ₹${(yourPrice - marketAvg).toLocaleString("en-IN")} above market average`);
  }

  if (position === 1) {
    advantages.push("You are the most competitively priced retailer");
  } else if (position <= 2) {
    advantages.push("You rank in the top 2 for pricing");
  } else {
    disadvantages.push(`You rank #${position} out of ${allPrices.length} retailers`);
  }

  if (product.ratingStats?.average >= 4.5) {
    advantages.push("Strong customer ratings support premium positioning");
  }

  if (product.ratingStats?.totalReviews > 200) {
    advantages.push("High review volume builds buyer confidence");
  }

  return {
    productName: product.name || "",
    yourPrice,
    marketAverage: marketAvg,
    marketLow,
    marketHigh,
    position,
    totalRetailers: allPrices.length,
    advantages,
    disadvantages,
    aiInsight: `Based on current market data, ${product.name} is positioned ${
      position === 1 ? "at the most competitive price point" : `at rank #${position}`
    } across ${allPrices.length} tracked retailers. ${
      yourPrice <= marketAvg
        ? "Your pricing strategy is competitive and aligned with market trends."
        : "Consider a price adjustment to improve competitive positioning."
    }`,
  };
}
