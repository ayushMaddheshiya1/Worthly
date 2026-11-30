import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPriceChangeLogDocument extends Document {
  productId: mongoose.Types.ObjectId;
  competitorId: mongoose.Types.ObjectId;
  competitorName: string;
  changeType: "price_increase" | "price_decrease" | "stock_in" | "stock_out";
  oldPrice: number | null;
  newPrice: number | null;
  difference: number | null;
  percentChange: number | null;
  detectedAt: Date;
}

const PriceChangeLogSchema = new Schema<IPriceChangeLogDocument>(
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
    changeType: {
      type: String,
      enum: ["price_increase", "price_decrease", "stock_in", "stock_out"],
      required: true,
    },
    oldPrice: { type: Number, default: null },
    newPrice: { type: Number, default: null },
    difference: { type: Number, default: null },
    percentChange: { type: Number, default: null },
    detectedAt: { type: Date, required: true },
  },
  {
    collection: "price_change_logs",
  }
);

PriceChangeLogSchema.index({ productId: 1, detectedAt: -1 });

export const PriceChangeLog: Model<IPriceChangeLogDocument> =
  mongoose.models.PriceChangeLog ||
  mongoose.model<IPriceChangeLogDocument>("PriceChangeLog", PriceChangeLogSchema);

export default PriceChangeLog;
