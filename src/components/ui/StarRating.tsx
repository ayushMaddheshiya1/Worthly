"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
  onRate?: (rating: number) => void;
  className?: string;
  showValue?: boolean;
}

export default function StarRating({
  rating,
  maxStars = 5,
  size = "md",
  interactive = false,
  onRate,
  className,
  showValue = false,
}: StarRatingProps) {
  const sizes = {
    sm: "h-3 w-3",
    md: "h-4 w-4",
    lg: "h-5 w-5",
  };

  const textSizes = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base",
  };

  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      {Array.from({ length: maxStars }, (_, i) => {
        const starValue = i + 1;
        const filled = starValue <= Math.floor(rating);
        const partial =
          !filled && starValue === Math.ceil(rating) && rating % 1 !== 0;

        return (
          <button
            key={i}
            type={interactive ? "button" : undefined}
            onClick={interactive && onRate ? () => onRate(starValue) : undefined}
            className={cn(
              "relative",
              interactive &&
                "cursor-pointer hover:scale-110 transition-transform focus:outline-none"
            )}
            aria-label={interactive ? `Rate ${starValue} stars` : undefined}
            tabIndex={interactive ? 0 : -1}
          >
            <Star
              className={cn(
                sizes[size],
                "transition-colors",
                filled
                  ? "fill-primary text-primary"
                  : partial
                  ? "fill-primary/40 text-primary/40"
                  : "fill-transparent text-border-light"
              )}
            />
          </button>
        );
      })}
      {showValue && (
        <span
          className={cn(
            "ml-1 font-medium text-text-secondary",
            textSizes[size]
          )}
        >
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}
