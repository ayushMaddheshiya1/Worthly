import mongoose, { Schema, Document, Model } from "mongoose";

export interface IReviewDocument extends Document {
  product: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  body: string;
  pros: string[];
  cons: string[];
  images: string[];
  helpfulVotes: number;
  status: "pending" | "approved" | "rejected";
  isVerifiedPurchase: boolean;
  sentiment: "positive" | "neutral" | "negative" | null;
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReviewDocument>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "Product reference is required"],
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    rating: {
      type: Number,
      required: [true, "Rating is required"],
      min: 1,
      max: 5,
    },
    title: {
      type: String,
      required: [true, "Review title is required"],
      trim: true,
      maxlength: 120,
    },
    body: {
      type: String,
      required: [true, "Review body is required"],
      trim: true,
    },
    pros: {
      type: [String],
      default: [],
    },
    cons: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    helpfulVotes: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    isVerifiedPurchase: {
      type: Boolean,
      default: false,
    },
    sentiment: {
      type: String,
      enum: ["positive", "neutral", "negative", null],
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "reviews",
  }
);

// Indexes matching existing collections
ReviewSchema.index({ product: 1, createdAt: -1 });
ReviewSchema.index({ user: 1, product: 1 }, { unique: true });
ReviewSchema.index({ status: 1 });

export const Review: Model<IReviewDocument> =
  mongoose.models.Review || mongoose.model<IReviewDocument>("Review", ReviewSchema);

export default Review;
