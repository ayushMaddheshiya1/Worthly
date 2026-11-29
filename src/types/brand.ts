import type { ObjectId } from "mongodb";

export interface Brand {
  _id?: ObjectId;
  name: string;
  slug: string;
  logo?: string | null;
  website?: string | null;
  description?: string | null;
  isActive: boolean;
  createdAt: Date;
}
