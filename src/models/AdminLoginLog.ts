import mongoose, { Schema, Document, Model } from "mongoose";
import type { AdminRole } from "@/types/admin";

export interface IAdminLoginLogDocument extends Document {
  userId: string;
  email: string;
  adminRole: AdminRole | null;
  ip: string;
  userAgent: string;
  action: "login" | "logout" | "failed";
  failReason?: string | null;
  createdAt: Date;
}

const AdminLoginLogSchema = new Schema<IAdminLoginLogDocument>(
  {
    userId: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    adminRole: {
      type: String,
      enum: ["super_admin", "product_manager", "review_moderator", "analyst", null],
      default: null,
    },
    ip: { type: String, default: "unknown" },
    userAgent: { type: String, default: "unknown" },
    action: {
      type: String,
      enum: ["login", "logout", "failed"],
      required: true,
    },
    failReason: { type: String, default: null },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: "admin_login_logs",
  }
);

AdminLoginLogSchema.index({ createdAt: -1 });
AdminLoginLogSchema.index({ userId: 1, createdAt: -1 });
AdminLoginLogSchema.index({ email: 1, createdAt: -1 });

export const AdminLoginLog: Model<IAdminLoginLogDocument> =
  mongoose.models.AdminLoginLog ||
  mongoose.model<IAdminLoginLogDocument>("AdminLoginLog", AdminLoginLogSchema);

export default AdminLoginLog;
