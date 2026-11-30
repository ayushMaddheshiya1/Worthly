"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import ProductCard from "@/components/product/ProductCard";
import {
  ProductEmptyState,
  ProductErrorState,
  ProductGridSkeleton,
} from "@/components/product/ProductCardSkeleton";
import type { ProductCard as ProductCardType } from "@/types/product";

interface HomeProductShelfProps {
  apiQuery: string;
  badgeIcon: React.ReactNode;
  badgeText: string;
  badgeColorClass?: string;
  title: string;
  subtitle: string;
  viewAllHref: string;
  viewAllLabel: string;
  sectionClassName?: string;
}

export default function HomeProductShelf({
  apiQuery,
  badgeIcon,
  badgeText,
  badgeColorClass = "text-primary",
  title,
  subtitle,
  viewAllHref,
  viewAllLabel,
  sectionClassName = "py-14 border-b border-border",
}: HomeProductShelfProps) {
  const [products, setProducts] = useState<ProductCardType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/products?${apiQuery}`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || "Failed to load products");
        }
        setProducts(json.data || []);
        setError(null);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Failed to load products");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [apiQuery, retryCount]);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    setRetryCount((c) => c + 1);
  };

  return (
    <section className={sectionClassName}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div
              className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider mb-1 ${badgeColorClass}`}
            >
              {badgeIcon}
              <span>{badgeText}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
              {title}
            </h2>
            <p className="text-xs sm:text-sm text-text-muted mt-1">{subtitle}</p>
          </div>
          <Link
            href={viewAllHref}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-primary hover:text-primary-light transition-colors"
          >
            <span>{viewAllLabel}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : error ? (
          <ProductErrorState message={error} onRetry={handleRetry} />
        ) : products.length === 0 ? (
          <ProductEmptyState
            title="No products available yet"
            description="Seed the database or add products to populate this section."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
