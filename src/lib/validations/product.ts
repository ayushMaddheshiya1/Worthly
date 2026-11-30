import { z } from "zod";

export const PRODUCT_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const productSlugSchema = z
  .string()
  .trim()
  .min(1, "Product slug is required")
  .max(160, "Product slug is too long")
  .regex(PRODUCT_SLUG_REGEX, "Invalid product slug format");

export const PRODUCT_SORT_VALUES = [
  "rating",
  "rating_desc",
  "highest_rated",
  "reviews_desc",
  "most_reviewed",
  "popular",
  "newest",
  "price_asc",
  "price_desc",
] as const;

export type ProductSortOption = (typeof PRODUCT_SORT_VALUES)[number];

const optionalPositiveNumber = z
  .string()
  .trim()
  .transform((val, ctx) => {
    const num = Number(val);
    if (!Number.isFinite(num) || num < 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Must be a valid non-negative number",
      });
      return z.NEVER;
    }
    return num;
  });

const optionalRatingNumber = z
  .string()
  .trim()
  .transform((val, ctx) => {
    const num = Number(val);
    if (!Number.isFinite(num) || num < 0 || num > 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Rating must be a number between 0 and 5",
      });
      return z.NEVER;
    }
    return num;
  });

export const productListQuerySchema = z
  .object({
    page: z
      .string()
      .trim()
      .optional()
      .transform((val, ctx) => {
        if (!val) return 1;
        const num = Number(val);
        if (!Number.isInteger(num) || num < 1) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "page must be a positive integer",
          });
          return z.NEVER;
        }
        return num;
      }),
    limit: z
      .string()
      .trim()
      .optional()
      .transform((val, ctx) => {
        if (!val) return 12;
        const num = Number(val);
        if (!Number.isInteger(num) || num < 1 || num > 50) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "limit must be an integer between 1 and 50",
          });
          return z.NEVER;
        }
        return num;
      }),
    search: z.string().trim().max(100, "Search query too long").optional(),
    category: z
      .string()
      .trim()
      .max(100)
      .regex(PRODUCT_SLUG_REGEX, "Invalid category slug")
      .optional(),
    brand: z
      .string()
      .trim()
      .max(100)
      .regex(PRODUCT_SLUG_REGEX, "Invalid brand slug")
      .optional(),
    minPrice: optionalPositiveNumber.optional(),
    maxPrice: optionalPositiveNumber.optional(),
    minRating: optionalRatingNumber.optional(),
    maxRating: optionalRatingNumber.optional(),
    sort: z.enum(PRODUCT_SORT_VALUES).optional().default("rating_desc"),
    featured: z
      .enum(["true", "false"])
      .optional()
      .transform((val) => (val === undefined ? undefined : val === "true")),
    trending: z
      .enum(["true", "false"])
      .optional()
      .transform((val) => (val === undefined ? undefined : val === "true")),
    slugs: z
      .string()
      .trim()
      .optional()
      .transform((val, ctx) => {
        if (!val) return undefined;
        const list = val
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        if (list.length > 10) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "At most 10 slugs can be requested at once",
          });
          return z.NEVER;
        }
        for (const slug of list) {
          if (!PRODUCT_SLUG_REGEX.test(slug)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: `Invalid slug in slugs parameter: ${slug}`,
            });
            return z.NEVER;
          }
        }
        return list;
      }),
  })
  .refine(
    (data) =>
      data.minPrice === undefined ||
      data.maxPrice === undefined ||
      data.minPrice <= data.maxPrice,
    {
      message: "minPrice cannot be greater than maxPrice",
      path: ["minPrice"],
    }
  )
  .refine(
    (data) =>
      data.minRating === undefined ||
      data.maxRating === undefined ||
      data.minRating <= data.maxRating,
    {
      message: "minRating cannot be greater than maxRating",
      path: ["minRating"],
    }
  );

export type ProductListQueryInput = z.infer<typeof productListQuerySchema>;

/**
 * Escapes regex metacharacters so user search input cannot inject regex patterns or cause ReDoS.
 */
export function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
