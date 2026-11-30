import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBrandDocument extends Document {
  name: string;
  slug: string;
  logo?: string | null;
  website?: string | null;
  description?: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BrandSchema = new Schema<IBrandDocument>(
  {
    name: {
      type: String,
      required: [true, "Brand name is required"],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, "Brand slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    logo: {
      type: String,
      default: null,
    },
    website: {
      type: String,
      default: null,
    },
    description: {
      type: String,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: "brands",
  }
);

// Timestamps and slug unique index are handled by schema definition

export const Brand: Model<IBrandDocument> =
  mongoose.models.Brand || mongoose.model<IBrandDocument>("Brand", BrandSchema);

export default Brand;
