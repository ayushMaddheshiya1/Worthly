import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICompetitorDocument extends Document {
  name: string;
  slug: string;
  website: string | null;
  logo: string | null;
  description: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CompetitorSchema = new Schema<ICompetitorDocument>(
  {
    name: {
      type: String,
      required: [true, "Competitor name is required"],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, "Competitor slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    website: { type: String, default: null },
    logo: { type: String, default: null },
    description: { type: String, default: null },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    collection: "competitors",
  }
);

CompetitorSchema.index({ slug: 1 }, { unique: true });
CompetitorSchema.index({ isActive: 1 });

export const Competitor: Model<ICompetitorDocument> =
  mongoose.models.Competitor ||
  mongoose.model<ICompetitorDocument>("Competitor", CompetitorSchema);

export default Competitor;
