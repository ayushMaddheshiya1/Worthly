import mongoose, { Schema, Document, Model } from "mongoose";
import type { AdminRole } from "@/types/admin";

export interface IUserDocument extends Document {
  name: string;
  email: string;
  passwordHash?: string | null;
  image?: string | null;
  role: "user" | "admin";
  adminRole?: AdminRole | null;
  isAdminActive?: boolean;
  lastAdminLogin?: Date | null;
  isEmailVerified: boolean;
  provider: "credentials" | "google";
  bio?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUserDocument>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please use a valid email address"],
    },
    passwordHash: {
      type: String,
      default: null,
    },
    image: {
      type: String,
      default: null,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    adminRole: {
      type: String,
      enum: ["super_admin", "product_manager", "review_moderator", "analyst", null],
      default: null,
    },
    isAdminActive: {
      type: Boolean,
      default: false,
    },
    lastAdminLogin: {
      type: Date,
      default: null,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    provider: {
      type: String,
      enum: ["credentials", "google"],
      default: "credentials",
    },
    bio: {
      type: String,
      default: null,
      maxlength: 250,
    },
  },
  {
    timestamps: true,
    collection: "users",
  }
);

// Prevent model recompilation during Next.js Hot Module Replacement (HMR)
export const User: Model<IUserDocument> =
  mongoose.models.User || mongoose.model<IUserDocument>("User", UserSchema);

export default User;
