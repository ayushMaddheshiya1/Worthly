import { z } from "zod";

export const reviewCreateSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
  rating: z
    .number()
    .int("Rating must be an integer")
    .min(1, "Please select at least 1 star")
    .max(5, "Rating cannot exceed 5 stars"),
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(120, "Title cannot exceed 120 characters"),
  body: z
    .string()
    .trim()
    .min(10, "Review description must be at least 10 characters")
    .max(3000, "Review description cannot exceed 3000 characters"),
  pros: z
    .array(z.string().trim().max(100, "Pro item too long"))
    .max(10, "At most 10 pros")
    .optional()
    .default([]),
  cons: z
    .array(z.string().trim().max(100, "Con item too long"))
    .max(10, "At most 10 cons")
    .optional()
    .default([]),
});

export const reviewUpdateSchema = z.object({
  rating: z
    .number()
    .int("Rating must be an integer")
    .min(1, "Please select at least 1 star")
    .max(5, "Rating cannot exceed 5 stars")
    .optional(),
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(120, "Title cannot exceed 120 characters")
    .optional(),
  body: z
    .string()
    .trim()
    .min(10, "Review description must be at least 10 characters")
    .max(3000, "Review description cannot exceed 3000 characters")
    .optional(),
  pros: z
    .array(z.string().trim().max(100, "Pro item too long"))
    .max(10, "At most 10 pros")
    .optional(),
  cons: z
    .array(z.string().trim().max(100, "Con item too long"))
    .max(10, "At most 10 cons")
    .optional(),
});

export type ReviewCreateInput = z.infer<typeof reviewCreateSchema>;
export type ReviewUpdateInput = z.infer<typeof reviewUpdateSchema>;
