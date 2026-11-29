import type { ObjectId } from "mongodb";

export interface User {
  _id?: ObjectId;
  name: string;
  email: string;
  passwordHash?: string | null;
  image?: string | null;
  role: "user" | "admin";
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
  bio?: string | null;
  createdAt: Date;
}
