import type { ObjectId } from "mongodb";

export interface Category {
  _id?: ObjectId;
  name: string;
  slug: string;
  description: string;
  icon: string;
  image?: string | null;
  parentId?: ObjectId | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CategoryWithCount extends Category {
  productCount: number;
}
