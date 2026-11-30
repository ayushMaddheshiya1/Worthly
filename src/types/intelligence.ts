import type { ObjectId } from "mongodb";

/* ------------------------------------------------------------------ */
/*  Competitor                                                        */
/* ------------------------------------------------------------------ */
export interface Competitor {
  _id?: ObjectId;
  name: string;
  slug: string;
  website: string | null;
  logo: string | null;
  description: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/* ------------------------------------------------------------------ */
/*  Price History (one record = one price snapshot for a retailer)     */
/* ------------------------------------------------------------------ */
export interface PriceHistoryRecord {
  _id?: ObjectId;
  productId: ObjectId;
  competitorId: ObjectId;        // references competitors._id
  competitorName: string;        // denormalized for fast reads
  price: number;
  currency: string;
  inStock: boolean;
  recordedAt: Date;
}

/* ------------------------------------------------------------------ */
/*  Price Change Log                                                  */
/* ------------------------------------------------------------------ */
export interface PriceChangeLog {
  _id?: ObjectId;
  productId: ObjectId;
  competitorId: ObjectId;
  competitorName: string;
  changeType: "price_increase" | "price_decrease" | "stock_in" | "stock_out";
  oldPrice: number | null;
  newPrice: number | null;
  difference: number | null;      // absolute value
  percentChange: number | null;   // percentage
  detectedAt: Date;
}

/* ------------------------------------------------------------------ */
/*  Price Alert                                                       */
/* ------------------------------------------------------------------ */
export interface PriceAlert {
  _id?: ObjectId;
  userId: ObjectId;
  productId: ObjectId;
  alertType: "price_drop" | "price_target" | "stock_available" | "competitor_change";
  threshold: number | null;
  isActive: boolean;
  lastTriggeredAt: Date | null;
  createdAt: Date;
}

/* ------------------------------------------------------------------ */
/*  API Response DTOs                                                 */
/* ------------------------------------------------------------------ */

export interface PriceGapCard {
  label: string;
  value: string;
  subLabel: string;
  badge: string;
  badgeType: "positive" | "negative" | "neutral";
  icon: string; // lucide icon name
}

export interface PriceHistoryPoint {
  date: string;      // ISO date string
  prices: Record<string, number>; // competitorName -> price
}

export interface ChangeLogEntry {
  id: string;
  competitorName: string;
  changeType: "price_increase" | "price_decrease" | "stock_in" | "stock_out";
  oldPrice: number | null;
  newPrice: number | null;
  difference: number | null;
  percentChange: number | null;
  detectedAt: string;
}

export interface CompetitorProfile {
  id: string;
  name: string;
  slug: string;
  website: string | null;
  logo: string | null;
  currentPrice: number | null;
  currency: string;
  inStock: boolean;
  priceDiffFromYou: number | null;    // percentage
  lastUpdated: string;
}

export interface IntelligenceOverview {
  product: {
    id: string;
    name: string;
    slug: string;
    brand: string;
    category: string;
    thumbnail: string;
    sku: string;
    yourPrice: number | null;
    currency: string;
  };
  priceGapCards: PriceGapCard[];
  competitorCount: number;
  retailerCount: number;
  hasAlternatives: boolean;
}

export interface PriceHistoryResponse {
  productName: string;
  period: string;
  dataPoints: PriceHistoryPoint[];
  competitors: string[];
}

export interface ChangeLogResponse {
  entries: ChangeLogEntry[];
  totalChangesToday: number;
  priceChanges: number;
  stockChanges: number;
}

export interface CompetitiveAdvantage {
  productName: string;
  yourPrice: number;
  marketAverage: number;
  marketLow: number;
  marketHigh: number;
  position: number;
  totalRetailers: number;
  advantages: string[];
  disadvantages: string[];
  aiInsight: string;
}
