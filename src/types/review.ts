import type { ObjectId } from "mongodb";

export interface Review {
  _id?: ObjectId;
  product: ObjectId;
  user: ObjectId;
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

export interface ReviewPopulated extends Omit<Review, "user" | "product"> {
  user: {
    _id: ObjectId;
    name: string;
    image?: string | null;
  };
  product?: {
    _id: ObjectId;
    name: string;
    slug: string;
    thumbnail: string;
  };
  hasVoted?: boolean;
}
