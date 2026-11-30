"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";

export function ProductCardSkeleton({ compact = false }: { compact?: boolean }) {
  return (
    <div className="bg-white border border-border shadow-card rounded-card overflow-hidden animate-pulse">
      <div className={cn("bg-surface-raised", compact ? "h-40" : "h-52")} />
      <div className={cn("space-y-3", compact ? "p-2.5" : "p-4")}>
        <div className="h-3 w-24 rounded bg-surface-raised" />
        <div className="space-y-1.5">
          <div className="h-4 w-full rounded bg-surface-raised" />
          <div className="h-4 w-2/3 rounded bg-surface-raised" />
        </div>
        <div className="h-3 w-28 rounded bg-surface-raised" />
        <div className="h-4 w-20 rounded bg-surface-raised" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({
  count = 4,
  columnsClass = "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5",
}: {
  count?: number;
  columnsClass?: string;
}) {
  return (
    <div className={cn("grid", columnsClass)} aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function ProductErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="text-center py-12 px-4 rounded-card bg-surface border border-danger/30 max-w-lg mx-auto">
      <AlertCircle className="h-8 w-8 text-danger mx-auto mb-3" />
      <h3 className="text-sm font-semibold text-text-primary mb-1">
        Unable to load products
      </h3>
      <p className="text-xs text-text-muted mb-4">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RefreshCw className="h-3.5 w-3.5" />
          Try Again
        </Button>
      )}
    </div>
  );
}

export function ProductEmptyState({
  title = "No products found",
  description = "Try adjusting your filters or search query.",
  action,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="text-center py-14 px-4 rounded-card bg-surface border border-border max-w-lg mx-auto">
      <div className="text-3xl mb-3">📦</div>
      <h3 className="text-base font-semibold text-text-primary mb-1">{title}</h3>
      <p className="text-xs text-text-muted mb-5">{description}</p>
      {action}
    </div>
  );
}
