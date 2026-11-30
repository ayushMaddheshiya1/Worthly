import mongoose, { Schema, Document, Model } from "mongoose";

export interface IProductDocument extends Document {
  name: string;
  slug: string;
  brand: mongoose.Types.ObjectId;
  category: mongoose.Types.ObjectId;
  description: string;
  images: string[];
  thumbnail: string;
  specifications: Record<string, string | number | boolean>;
  tags: string[];
  priceRange: {
    min: number | null;
    max: number | null;
    currency: string;
  };
  ratingStats: {
    average: number;
    totalReviews: number;
    distribution: {
      1: number;
      2: number;
      3: number;
      4: number;
      5: number;
    };
  };
  aiSummary: {
    summary: string | null;
    pros: string[];
    cons: string[];
    sentiment: "positive" | "mixed" | "negative" | null;
    lastGeneratedAt: Date | null;
  };
  isActive: boolean;
  isFeatured: boolean;
  isTrending: boolean;
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProductDocument>(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, "Product slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    brand: {
      type: Schema.Types.ObjectId,
      ref: "Brand",
      required: [true, "Brand reference is required"],
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category reference is required"],
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
    },
    images: {
      type: [String],
      default: [],
    },
    thumbnail: {
      type: String,
      required: [true, "Product thumbnail is required"],
    },
    specifications: {
      type: Schema.Types.Mixed,
      default: {},
    },
    tags: {
      type: [String],
      default: [],
    },
    priceRange: {
      min: { type: Number, default: null },
      max: { type: Number, default: null },
      currency: { type: String, default: "INR" },
    },
    ratingStats: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      totalReviews: { type: Number, default: 0 },
      distribution: {
        1: { type: Number, default: 0 },
        2: { type: Number, default: 0 },
        3: { type: Number, default: 0 },
        4: { type: Number, default: 0 },
        5: { type: Number, default: 0 },
      },
    },
    aiSummary: {
      summary: { type: String, default: null },
      pros: { type: [String], default: [] },
      cons: { type: [String], default: [] },
      sentiment: {
        type: String,
        enum: ["positive", "mixed", "negative", null],
        default: null,
      },
      lastGeneratedAt: { type: Date, default: null },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isTrending: {
      type: Boolean,
      default: false,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    collection: "products",
  }
);

// Indexes matching existing database indexes for optimal lookup performance
ProductSchema.index({ category: 1 });
ProductSchema.index({ brand: 1 });
ProductSchema.index({ "ratingStats.average": -1 });
ProductSchema.index({ "ratingStats.totalReviews": -1 });
ProductSchema.index({ viewCount: -1 });
ProductSchema.index({ "priceRange.min": 1 });
ProductSchema.index({ isFeatured: 1, isTrending: 1 });
ProductSchema.index({ name: "text", description: "text" });

export const Product: Model<IProductDocument> =
  mongoose.models.Product || mongoose.model<IProductDocument>("Product", ProductSchema);

export default Product;
