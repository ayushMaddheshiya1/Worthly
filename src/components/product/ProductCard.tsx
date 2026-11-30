"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Check, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { formatPrice } from "@/lib/utils/format";
import StarRating from "@/components/ui/StarRating";
import Badge from "@/components/ui/Badge";
import { useCompare } from "@/context/CompareContext";
import type { ProductCard as ProductCardType } from "@/types/product";

interface ProductCardProps {
  product: ProductCardType;
  className?: string;
  compact?: boolean;
}

export default function ProductCard({
  product,
  className,
  compact = false,
}: ProductCardProps) {
  const { name, slug, thumbnail, brand, category, priceRange, ratingStats, isFeatured, isTrending } =
    product;

  const { isSelected, toggleProduct } = useCompare();
  const checked = isSelected(slug);
  const hasPrice = priceRange.min !== null;
  const discountPct =
    priceRange.min && priceRange.max && priceRange.max > priceRange.min
      ? Math.round(((priceRange.max - priceRange.min) / priceRange.max) * 100)
      : 0;

  return (
    <article
      className={cn(
        "group bg-white border border-border shadow-card rounded-card overflow-hidden",
        "hover:border-primary/50 hover:shadow-2xl hover:shadow-black/60 transition-all duration-200",
        className
      )}
    >
      {/* Image */}
      <Link href={`/products/${slug}`} className="block relative">
        <div
          style={{ position: "relative" }}
          className={cn(
            "relative bg-surface-raised overflow-hidden",
            compact ? "h-40" : "h-52"
          )}
        >
          {thumbnail ? (
            <Image
              src={thumbnail}
              alt={name}
              fill
              className="object-contain p-3 group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-text-muted text-4xl">
              📦
            </div>
          )}
        </div>

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {isFeatured && <Badge variant="primary">Featured</Badge>}
          {isTrending && <Badge variant="warning">Trending</Badge>}
        </div>

        {/* Wishlist (Phase 2: will be functional) */}
        <button
          className="absolute top-2 right-2 h-7 w-7 rounded-full bg-surface/80 backdrop-blur-sm border border-border flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-surface hover:text-primary text-text-muted"
          aria-label={`Save ${name} to wishlist`}
          onClick={(e) => e.preventDefault()}
        >
          <Heart className="h-3.5 w-3.5" />
        </button>
      </Link>

      {/* Content */}
      <div className={cn("p-3", compact ? "p-2.5" : "p-4")}>
        {/* Category & Brand */}
        <div className="flex items-center gap-1.5 mb-1.5">
          <Link
            href={`/categories/${category.slug}`}
            className="text-2xs text-text-muted hover:text-primary transition-colors"
          >
            {category.name}
          </Link>
          <span className="text-border-light">·</span>
          <span className="text-2xs text-text-muted">{brand.name}</span>
        </div>

        {/* Product Name */}
        <Link href={`/products/${slug}`}>
          <h3
            className={cn(
              "font-medium text-text-primary hover:text-primary transition-colors line-clamp-2 leading-snug",
              compact ? "text-sm" : "text-sm"
            )}
          >
            {name}
          </h3>
        </Link>

        {/* Rating */}
        {ratingStats.totalReviews > 0 ? (
          <div className="flex items-center gap-1.5 mt-2">
            <StarRating rating={ratingStats.average} size="sm" />
            <span className="text-xs text-text-secondary font-medium">
              {ratingStats.average.toFixed(1)}
            </span>
            <span className="text-xs text-text-muted">
              ({ratingStats.totalReviews.toLocaleString()})
            </span>
          </div>
        ) : (
          <p className="mt-2 text-xs text-text-muted">No reviews yet</p>
        )}

        {/* Price & Discount */}
        {hasPrice && (
          <div className="mt-2.5 flex items-center gap-2 flex-wrap">
            <span className="text-sm font-bold text-text-primary">
              {priceRange.min !== null
                ? formatPrice(priceRange.min, priceRange.currency)
                : ""}
            </span>
            {priceRange.max !== null && priceRange.max > (priceRange.min || 0) && (
              <>
                <span className="text-xs text-text-muted line-through">
                  {formatPrice(priceRange.max, priceRange.currency)}
                </span>
                {discountPct > 0 && (
                  <span className="text-2xs font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-success">
                    -{discountPct}%
                  </span>
                )}
              </>
            )}
          </div>
        )}

        {/* Buy Now + Compare Checkbox (Reference Image Style) */}
        {!compact && (
          <div className="mt-3 pt-3 border-t border-border space-y-2.5">
            <Link
              href={`/products/${slug}`}
              className="w-full h-8 rounded-input border border-border bg-surface-raised hover:bg-primary hover:text-white hover:border-primary text-xs font-medium text-text-primary flex items-center justify-center gap-1.5 transition-colors"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Buy Now</span>
            </Link>

            <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-text-secondary hover:text-text-primary">
              <button
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => toggleProduct(product)}
                className={cn(
                  "h-4 w-4 rounded border flex items-center justify-center transition-colors",
                  checked
                    ? "bg-primary border-primary text-white"
                    : "bg-white border-border-light hover:border-primary"
                )}
              >
                {checked && <Check className="h-3 w-3 stroke-[3]" />}
              </button>
              <span
                onClick={() => toggleProduct(product)}
                className={cn(checked && "font-semibold text-primary")}
              >
                Compare
              </span>
            </label>
          </div>
        )}
      </div>
    </article>
  );
}
