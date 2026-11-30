"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import SearchBar from "@/components/search/SearchBar";
import Pagination from "@/components/ui/Pagination";
import Button from "@/components/ui/Button";
import {
  ProductEmptyState,
  ProductErrorState,
  ProductGridSkeleton,
} from "@/components/product/ProductCardSkeleton";
import { RATING_FILTER_OPTIONS, SORT_OPTIONS } from "@/lib/constants";
import type { BrandSummaryDTO, CategorySummaryDTO } from "@/lib/db/products";
import type { ProductCard as ProductCardType } from "@/types/product";

interface ProductsExplorerProps {
  lockedCategorySlug?: string;
  basePath?: string;
  hideCategoryBar?: boolean;
  hideHeader?: boolean;
}

export default function ProductsExplorer({
  lockedCategorySlug,
  basePath = "/products",
  hideCategoryBar = false,
  hideHeader = false,
}: ProductsExplorerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const page = Math.max(1, Number(searchParams.get("page") || 1) || 1);
  const search = searchParams.get("search") || searchParams.get("q") || "";
  const category = lockedCategorySlug || searchParams.get("category") || "";
  const brand = searchParams.get("brand") || "";
  const minRating = searchParams.get("minRating") || "";
  const sort = searchParams.get("sort") || "rating_desc";
  const featured = searchParams.get("featured") || "";
  const trending = searchParams.get("trending") || "";

  const [products, setProducts] = useState<ProductCardType[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const [categories, setCategories] = useState<CategorySummaryDTO[]>([]);
  const [brands, setBrands] = useState<BrandSummaryDTO[]>([]);

  const updateParams = useCallback(
    (updates: Record<string, string | null>, resetPage = true) => {
      const next = new URLSearchParams(searchParams.toString());
      next.delete("q");
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === "") {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }
      if (resetPage) {
        next.delete("page");
      }
      const qs = next.toString();
      router.push(qs ? `${basePath}?${qs}` : basePath, { scroll: false });
    },
    [basePath, router, searchParams]
  );

  const apiQueryString = useMemo(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "12");
    params.set("sort", sort);
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (brand) params.set("brand", brand);
    if (minRating) params.set("minRating", minRating);
    if (featured) params.set("featured", featured);
    if (trending) params.set("trending", trending);
    return params.toString();
  }, [page, sort, search, category, brand, minRating, featured, trending]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/products?${apiQueryString}`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || "Failed to fetch products");
        }
        setProducts(json.data || []);
        setTotal(json.pagination?.total ?? 0);
        setTotalPages(json.pagination?.totalPages ?? 0);
        setError(null);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Failed to fetch products");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [apiQueryString, retryCount]);

  useEffect(() => {
    const controller = new AbortController();
    if (!hideCategoryBar) {
      fetch("/api/categories", { signal: controller.signal })
        .then((res) => res.json())
        .then((json) => {
          if (json.success) setCategories(json.data || json.categories || []);
        })
        .catch(() => {});
    }
    fetch("/api/brands", { signal: controller.signal })
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setBrands(json.data || []);
      })
      .catch(() => {});

    return () => controller.abort();
  }, [hideCategoryBar]);

  const handleDebouncedSearch = useCallback(
    (value: string) => {
      if (value !== search) {
        updateParams({ search: value || null });
      }
    },
    [search, updateParams]
  );

  const hasActiveFilters = Boolean(
    search || (!lockedCategorySlug && category) || brand || minRating || featured || trending
  );

  const clearFilters = () => {
    setLoading(true);
    router.push(basePath, { scroll: false });
  };

  return (
    <div>
      {/* Header */}
      {!hideHeader && (
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
              All Reviewed Products
            </h1>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              Community ratings, detailed pros/cons, and verified buyer breakdowns
            </p>
          </div>
          <div className="w-full md:w-80">
            <SearchBar
              key={search}
              defaultValue={search}
              placeholder="Filter products by name..."
              onSearch={handleDebouncedSearch}
            />
          </div>
        </div>
      )}

      {/* Category Pills Bar */}
      {!hideCategoryBar && (
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 no-scrollbar text-xs">
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              updateParams({ category: null });
            }}
            className={`px-3 py-1.5 rounded-pill font-semibold flex-shrink-0 transition-colors ${
              !category
                ? "bg-primary text-white"
                : "bg-surface border border-border text-text-secondary hover:text-text-primary hover:border-border-light"
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => {
                setLoading(true);
                updateParams({ category: cat.slug });
              }}
              className={`px-3 py-1.5 rounded-pill flex-shrink-0 transition-colors ${
                category === cat.slug
                  ? "bg-primary text-white font-semibold"
                  : "bg-surface border border-border text-text-secondary hover:text-text-primary hover:border-border-light"
              }`}
            >
              {cat.icon} {cat.name}
            </button>
          ))}
        </div>
      )}

      {/* Filter & Sort Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-border text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-text-muted mr-1">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filters:</span>
          </span>

          {/* Brand Filter */}
          <select
            value={brand}
            onChange={(e) => {
              setLoading(true);
              updateParams({ brand: e.target.value || null });
            }}
            aria-label="Filter by brand"
            className="h-8 px-2.5 rounded-input bg-surface border border-border text-text-primary focus:outline-none focus:border-primary"
          >
            <option value="">All Brands</option>
            {brands.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>

          {/* Rating Filter */}
          <select
            value={minRating}
            onChange={(e) => {
              setLoading(true);
              updateParams({ minRating: e.target.value || null });
            }}
            aria-label="Filter by minimum rating"
            className="h-8 px-2.5 rounded-input bg-surface border border-border text-text-primary focus:outline-none focus:border-primary"
          >
            <option value="">Any Rating</option>
            {RATING_FILTER_OPTIONS.map((opt) => (
              <option key={opt.value} value={String(opt.value)}>
                {opt.label}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 px-2.5 h-8 rounded-input bg-surface-raised border border-border text-text-secondary hover:text-text-primary transition-colors"
            >
              <X className="h-3 w-3" />
              <span>Clear</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 ml-auto">
          {!loading && !error && (
            <span className="text-text-muted">
              {total} {total === 1 ? "product" : "products"}
            </span>
          )}
          <select
            value={sort}
            onChange={(e) => {
              setLoading(true);
              updateParams({ sort: e.target.value });
            }}
            aria-label="Sort products"
            className="h-8 px-2.5 rounded-input bg-surface border border-border text-text-primary focus:outline-none focus:border-primary"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <ProductGridSkeleton count={8} />
      ) : error ? (
        <ProductErrorState
          message={error}
          onRetry={() => {
            setLoading(true);
            setError(null);
            setRetryCount((c) => c + 1);
          }}
        />
      ) : products.length === 0 ? (
        <ProductEmptyState
          title="No matching products found"
          description={
            hasActiveFilters
              ? "No products match your current filters. Try resetting filters or searching another keyword."
              : "No products are cataloged in MongoDB yet. Run the database seed to populate sample products."
          }
          action={
            hasActiveFilters ? (
              <Button variant="primary" size="sm" onClick={clearFilters}>
                Reset Filters
              </Button>
            ) : (
              <Link href="/">
                <Button variant="secondary" size="sm">
                  Back to Home
                </Button>
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={(nextPage) => {
              setLoading(true);
              updateParams({ page: String(nextPage) }, false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="mt-10"
          />
        </>
      )}
    </div>
  );
}
