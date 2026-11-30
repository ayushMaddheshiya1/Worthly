import type { ObjectId } from "mongodb";
import type { AdminRole } from "./admin";

export interface User {
  _id?: ObjectId;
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

// Safe user for client consumption (no password hash)
export interface SafeUser {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role: "user" | "admin";
  adminRole?: AdminRole | null;
  isEnvAdmin?: boolean;
  bio?: string | null;
  createdAt: Date;
}
