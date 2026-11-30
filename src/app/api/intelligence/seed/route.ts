import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/client";
import {
  getProductsCollection,
  getCompetitorsCollection,
  getPriceHistoryCollection,
  getPriceChangeLogsCollection,
} from "@/lib/db/collections";
import {
  SAMPLE_COMPETITORS,
  generatePriceHistory,
  generateChangeLogs,
} from "@/lib/intelligence-seed-data";

export async function POST() {
  try {
    await connectToDatabase();

    const competitorsCol = await getCompetitorsCollection();
    const priceHistoryCol = await getPriceHistoryCollection();
    const changeLogsCol = await getPriceChangeLogsCollection();
    const productsCol = await getProductsCollection();

    // 1. Seed Competitors
    const competitorIdMap = new Map<string, string>();

    for (const comp of SAMPLE_COMPETITORS) {
      const result = await competitorsCol.findOneAndUpdate(
        { slug: comp.slug },
        {
          $set: {
            name: comp.name,
            slug: comp.slug,
            website: comp.website,
            logo: comp.logo,
            description: comp.description,
            isActive: true,
            updatedAt: new Date(),
          },
          $setOnInsert: { createdAt: new Date() },
        },
        { upsert: true, returnDocument: "after" }
      );
      if (result?._id) {
        competitorIdMap.set(comp.slug, result._id.toString());
      }
    }

    console.log(`✓ Seeded ${SAMPLE_COMPETITORS.length} competitors.`);

    // 2. Seed price history & change logs for all active products
    const products = await productsCol
      .find({ isActive: true })
      .project({ _id: 1, name: 1, slug: 1, "priceRange.min": 1 })
      .toArray();

    let totalHistoryRecords = 0;
    let totalChangeLogs = 0;

    for (const product of products) {
      const basePrice = product.priceRange?.min || 10000;
      const productId = product._id;

      // Clear existing demo data for this product
      await priceHistoryCol.deleteMany({ productId });
      await changeLogsCol.deleteMany({ productId });

      // Generate 14 days of price history
      const histories = generatePriceHistory(basePrice, 14);

      for (const history of histories) {
        const compId = competitorIdMap.get(history.competitorSlug);
        if (!compId) continue;

        const compName =
          SAMPLE_COMPETITORS.find((c) => c.slug === history.competitorSlug)?.name || history.competitorSlug;

        const records = history.prices.map((p) => ({
          productId,
          competitorId: compId,
          competitorName: compName,
          price: p.price,
          currency: "INR",
          inStock: p.inStock,
          recordedAt: p.date,
        }));

        if (records.length > 0) {
          await priceHistoryCol.insertMany(records as never[]);
          totalHistoryRecords += records.length;
        }
      }

      // Generate change logs
      const changeLogs = generateChangeLogs(histories);

      for (const log of changeLogs) {
        const compId = competitorIdMap.get(log.competitorSlug);
        if (!compId) continue;

        const compName =
          SAMPLE_COMPETITORS.find((c) => c.slug === log.competitorSlug)?.name || log.competitorSlug;

        await changeLogsCol.insertOne({
          productId,
          competitorId: compId,
          competitorName: compName,
          changeType: log.changeType,
          oldPrice: log.oldPrice,
          newPrice: log.newPrice,
          difference: log.difference,
          percentChange: log.percentChange,
          detectedAt: log.detectedAt,
        } as never);
        totalChangeLogs++;
      }
    }

    console.log(`✓ Seeded ${totalHistoryRecords} price history records.`);
    console.log(`✓ Seeded ${totalChangeLogs} change log entries.`);

    return NextResponse.json({
      success: true,
      message: "Intelligence data seeded successfully",
      stats: {
        competitors: SAMPLE_COMPETITORS.length,
        products: products.length,
        priceHistoryRecords: totalHistoryRecords,
        changeLogs: totalChangeLogs,
      },
    });
  } catch (error) {
    console.error("Intelligence seed error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Seed failed",
      },
      { status: 500 }
    );
  }
}
