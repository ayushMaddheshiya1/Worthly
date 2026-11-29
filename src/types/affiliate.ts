import type { ObjectId } from "mongodb";

export interface AffiliateLink {
  _id?: ObjectId;
  product: ObjectId;
  merchant: string;
  url: string;
  displayPrice?: number | null;
  currency: string;
  isActive: boolean;
  clickCount: number;
  addedBy: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface AffiliateClick {
  _id?: ObjectId;
  linkId: ObjectId;
  productId: ObjectId;
  userId?: ObjectId | null;
  merchant: string;
  timestamp: Date;
  ipHash?: string;
  userAgent?: string;
}
