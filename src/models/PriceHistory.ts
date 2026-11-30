import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPriceHistoryDocument extends Document {
  productId: mongoose.Types.ObjectId;
  competitorId: mongoose.Types.ObjectId;
  competitorName: string;
  price: number;
  currency: string;
  inStock: boolean;
  recordedAt: Date;
}

const PriceHistorySchema = new Schema<IPriceHistoryDocument>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    competitorId: {
      type: Schema.Types.ObjectId,
      ref: "Competitor",
      required: true,
    },
    competitorName: { type: String, required: true },
    price: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    inStock: { type: Boolean, default: true },
    recordedAt: { type: Date, required: true },
  },
  {
    collection: "price_history",
  }
);

PriceHistorySchema.index({ productId: 1, recordedAt: -1 });
PriceHistorySchema.index({ productId: 1, competitorId: 1, recordedAt: -1 });

export const PriceHistory: Model<IPriceHistoryDocument> =
  mongoose.models.PriceHistory ||
  mongoose.model<IPriceHistoryDocument>("PriceHistory", PriceHistorySchema);

export default PriceHistory;
