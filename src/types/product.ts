import type { ObjectId } from "mongodb";

export interface RatingStats {
  average: number;
  totalReviews: number;
  distribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}

export interface AISummary {
  summary: string | null;
  pros: string[];
  cons: string[];
  sentiment: "positive" | "mixed" | "negative" | null;
  lastGeneratedAt: Date | null;
}

export interface PriceRange {
  min: number | null;
  max: number | null;
  currency: string;
}

export interface Product {
  _id?: ObjectId;
  name: string;
  slug: string;
  brand: ObjectId;
  category: ObjectId;
  description: string;
  images: string[];
  thumbnail: string;
  specifications: Record<string, string | number | boolean>;
  tags: string[];
  priceRange: PriceRange;
  ratingStats: RatingStats;
  aiSummary: AISummary;
  isActive: boolean;
  isFeatured: boolean;
  isTrending: boolean;
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

// Product with populated brand and category (for display)
export interface ProductPopulated extends Omit<Product, "brand" | "category"> {
  brand: {
    _id: ObjectId;
    name: string;
    slug: string;
    logo?: string | null;
  };
  category: {
    _id: ObjectId;
    name: string;
    slug: string;
  };
}

// Lightweight card version
export interface ProductCard {
  _id: string;
  name: string;
  slug: string;
  thumbnail: string;
  brand: { name: string; slug: string };
  category: { name: string; slug: string };
  priceRange: PriceRange;
  ratingStats: RatingStats;
  isFeatured: boolean;
  isTrending: boolean;
}
