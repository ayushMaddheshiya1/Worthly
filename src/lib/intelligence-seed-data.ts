/**
 * Intelligence Seed Data — Worthly
 *
 * IMPORTANT: This is SAMPLE / DEMO data for the Competitive Intelligence feature.
 * These are NOT real competitor prices. All values are simulated for demonstration.
 * In production, real data would come from price scraping APIs or retailer integrations.
 */

export const SAMPLE_COMPETITORS = [
  {
    name: "Worthly Store",
    slug: "worthly-store",
    website: "https://worthly.com",
    logo: null,
    description: "Your own store pricing (baseline)",
    isYou: true,
  },
  {
    name: "TechBazaar",
    slug: "techbazaar",
    website: "https://techbazaar.example.com",
    logo: null,
    description: "Popular electronics marketplace with competitive pricing",
  },
  {
    name: "MegaMart",
    slug: "megamart",
    website: "https://megamart.example.com",
    logo: null,
    description: "Large multi-category online retailer",
  },
  {
    name: "PrimeDeals",
    slug: "primedeals",
    website: "https://primedeals.example.com",
    logo: null,
    description: "Deal-focused marketplace with flash sales",
  },
  {
    name: "GadgetHub",
    slug: "gadgethub",
    website: "https://gadgethub.example.com",
    logo: null,
    description: "Specialized electronics and gadget store",
  },
];

/**
 * Generates simulated price history data for a product across competitors.
 * Prices fluctuate realistically around a base price.
 */
export function generatePriceHistory(
  basePrice: number,
  daysBack: number = 14
): {
  competitorSlug: string;
  prices: { date: Date; price: number; inStock: boolean }[];
}[] {
  const now = new Date();
  return SAMPLE_COMPETITORS.map((comp, compIdx) => {
    // Each competitor has a slightly different base price
    const offset = comp.slug === "worthly-store"
      ? 0
      : (compIdx - 2) * basePrice * 0.04; // ±4% from your price
    const competitorBase = basePrice + offset;

    const prices: { date: Date; price: number; inStock: boolean }[] = [];
    let currentPrice = competitorBase;

    for (let d = daysBack; d >= 0; d--) {
      const date = new Date(now);
      date.setDate(date.getDate() - d);
      date.setHours(0, 0, 0, 0);

      // Simulate small daily fluctuations (±2%)
      const fluctuation = (Math.random() - 0.5) * 0.04 * basePrice;
      currentPrice = Math.round(competitorBase + fluctuation);

      // Occasional stock outage (5% chance)
      const inStock = Math.random() > 0.05;

      prices.push({ date, price: currentPrice, inStock });
    }

    return { competitorSlug: comp.slug, prices };
  });
}

/**
 * Generate change log entries from price history data.
 */
export function generateChangeLogs(
  priceHistories: {
    competitorSlug: string;
    prices: { date: Date; price: number; inStock: boolean }[];
  }[]
): {
  competitorSlug: string;
  changeType: "price_increase" | "price_decrease" | "stock_in" | "stock_out";
  oldPrice: number | null;
  newPrice: number | null;
  difference: number | null;
  percentChange: number | null;
  detectedAt: Date;
}[] {
  const logs: {
    competitorSlug: string;
    changeType: "price_increase" | "price_decrease" | "stock_in" | "stock_out";
    oldPrice: number | null;
    newPrice: number | null;
    difference: number | null;
    percentChange: number | null;
    detectedAt: Date;
  }[] = [];

  for (const history of priceHistories) {
    for (let i = 1; i < history.prices.length; i++) {
      const prev = history.prices[i - 1];
      const curr = history.prices[i];

      // Stock changes
      if (prev.inStock && !curr.inStock) {
        logs.push({
          competitorSlug: history.competitorSlug,
          changeType: "stock_out",
          oldPrice: prev.price,
          newPrice: null,
          difference: null,
          percentChange: null,
          detectedAt: curr.date,
        });
      } else if (!prev.inStock && curr.inStock) {
        logs.push({
          competitorSlug: history.competitorSlug,
          changeType: "stock_in",
          oldPrice: null,
          newPrice: curr.price,
          difference: null,
          percentChange: null,
          detectedAt: curr.date,
        });
      }

      // Price changes (only when both in stock and significant change > 0.5%)
      if (prev.inStock && curr.inStock && prev.price !== curr.price) {
        const diff = Math.abs(curr.price - prev.price);
        const pctChange = (diff / prev.price) * 100;
        if (pctChange > 0.5) {
          logs.push({
            competitorSlug: history.competitorSlug,
            changeType: curr.price > prev.price ? "price_increase" : "price_decrease",
            oldPrice: prev.price,
            newPrice: curr.price,
            difference: diff,
            percentChange: Math.round(pctChange * 10) / 10,
            detectedAt: curr.date,
          });
        }
      }
    }
  }

  return logs.sort((a, b) => b.detectedAt.getTime() - a.detectedAt.getTime());
}
