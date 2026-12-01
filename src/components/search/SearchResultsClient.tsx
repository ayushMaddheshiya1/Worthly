"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import ProductCard from "@/components/product/ProductCard";
import SearchBar from "@/components/search/SearchBar";
import Pagination from "@/components/ui/Pagination";
import {
  ProductErrorState,
  ProductGridSkeleton,
} from "@/components/product/ProductCardSkeleton";
import AiProductReviewCard from "@/components/ai/AiProductReviewCard";
import type { CategorySummaryDTO } from "@/lib/db/products";
import type { ProductCard as ProductCardType } from "@/types/product";
import type { GeminiProductAnalysis } from "@/lib/ai/gemini";
import { History, Sparkles } from "lucide-react";

const SEARCH_HISTORY_KEY = "worthly:search-history:v1";
const SEARCH_HISTORY_LIMIT = 8;
const SEARCH_HISTORY_EVENT = "worthly:search-history-change";
const EMPTY_SEARCH_HISTORY: string[] = [];
let cachedHistoryRaw: string | null = null;
let cachedHistory: string[] = EMPTY_SEARCH_HISTORY;

function getSearchHistorySnapshot() {
  let raw: string | null;
  try {
    raw = localStorage.getItem(SEARCH_HISTORY_KEY);
  } catch {
    return EMPTY_SEARCH_HISTORY;
  }
  if (raw === cachedHistoryRaw) return cachedHistory;

  cachedHistoryRaw = raw;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cachedHistory = Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string").slice(0, SEARCH_HISTORY_LIMIT)
      : EMPTY_SEARCH_HISTORY;
  } catch {
    cachedHistory = EMPTY_SEARCH_HISTORY;
  }
  return cachedHistory;
}

function subscribeToSearchHistory(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(SEARCH_HISTORY_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(SEARCH_HISTORY_EVENT, onChange);
  };
}

function saveSearchHistory(history: string[]) {
  try {
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(history));
  } catch {
    // Search still works when browser storage is unavailable.
  }
  cachedHistoryRaw = null;
  window.dispatchEvent(new Event(SEARCH_HISTORY_EVENT));
}

function clearSavedSearchHistory() {
  try {
    localStorage.removeItem(SEARCH_HISTORY_KEY);
  } catch {
    // Keep the in-memory history cleared if storage is unavailable.
  }
  cachedHistoryRaw = null;
  window.dispatchEvent(new Event(SEARCH_HISTORY_EVENT));
}

export default function SearchResultsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const query = (searchParams.get("q") || "").trim();
  const category = (searchParams.get("category") || "").trim();
  const page = Math.max(1, Number(searchParams.get("page") || 1) || 1);

  const [results, setResults] = useState<ProductCardType[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [categories, setCategories] = useState<CategorySummaryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const searchHistory = useSyncExternalStore(
    subscribeToSearchHistory,
    getSearchHistorySnapshot,
    () => EMPTY_SEARCH_HISTORY
  );

  // --- AI state ---
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiData, setAiData] = useState<GeminiProductAnalysis | null>(null);
  const [aiRequest, setAiRequest] = useState<{ id: number; query: string } | null>(null);
  const aiRequestIdRef = useRef(0);
  const aiStartedRequestIdRef = useRef(0);

  const updateSearchUrl = useCallback(
    (updates: Record<string, string | null>, resetPage = true, replace = false) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, val] of Object.entries(updates)) {
        if (!val) next.delete(key);
        else next.set(key, val);
      }
      if (resetPage) next.delete("page");
      const qs = next.toString();
      const href = qs ? `/search?${qs}` : "/search";
      if (replace) router.replace(href, { scroll: false });
      else router.push(href, { scroll: false });
    },
    [router, searchParams]
  );

  useEffect(() => {
    if (!query) return;
    const currentHistory = getSearchHistorySnapshot();
    const nextHistory = [query, ...currentHistory.filter((item) => item.toLowerCase() !== query.toLowerCase())]
      .slice(0, SEARCH_HISTORY_LIMIT);
    saveSearchHistory(nextHistory);
  }, [query]);

  const clearSearchHistory = useCallback(() => {
    clearSavedSearchHistory();
  }, []);

  // ---- DB search effect ----
  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (query || category) {
      if (query) params.set("search", query);
      if (category) params.set("category", category);
      params.set("page", String(page));
      params.set("limit", "12");
      params.set("sort", "rating_desc");
    } else {
      params.set("trending", "true");
      params.set("limit", "4");
      params.set("sort", "popular");
    }

    fetch(`/api/products?${params.toString()}`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || "Search failed");
        }
        if (!controller.signal.aborted) {
          setResults(json.data || []);
          setTotal(json.pagination?.total ?? 0);
          setTotalPages(json.pagination?.totalPages ?? 0);
          setError(null);
          setLoading(false);
          // Clear any previous recommendation when the search results change.
          setAiLoading(false);
          setAiData(null);
          setAiError(null);
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "Failed to search products");
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [query, category, page, retryCount]);

  // ---- Categories fetch ----
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/categories", { signal: controller.signal })
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setCategories(json.data || json.categories || []);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  // ---- Trigger AI only after the user requests a recommendation ----
  useEffect(() => {
    if (!aiRequest || aiRequest.query !== query) return;
    if (loading) return;
    if (error) return;
    if (!query || category) return;
    if (results.length > 0) return;
    if (aiStartedRequestIdRef.current === aiRequest.id) return;
    aiStartedRequestIdRef.current = aiRequest.id;

    setAiLoading(true);
    setAiError(null);
    setAiData(null);
    const controller = new AbortController();

    fetch("/api/ai/product-review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
      signal: controller.signal,
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "AI analysis failed.");
        }
        if (!controller.signal.aborted) {
          setAiData(json.data);
          setAiError(null);
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setAiError(
          err instanceof Error ? err.message : "AI analysis failed. Please retry."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setAiLoading(false);
      });

    return () => controller.abort();
  }, [aiRequest, loading, error, results, query, category]);

  const handleDebouncedSearch = useCallback(
    (value: string) => {
      if (value !== query) {
        setLoading(true);
        updateSearchUrl({ q: value || null }, true, true);
      }
    },
    [query, updateSearchUrl]
  );

  const handleAiRequest = () => {
    const id = ++aiRequestIdRef.current;
    setAiError(null);
    setAiData(null);
    setAiRequest({ id, query });
  };

  const isFiltered = Boolean(query || category);
  const showAiSection = Boolean(query && !category && !loading && !error && results.length === 0);

  return (
    <div>
      {/* Search Header */}
      <div className="max-w-2xl mx-auto mb-8 text-center">
        <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight mb-2">
          Product Discovery Search
        </h1>
        <p className="text-xs sm:text-sm text-text-muted mb-6">
          Search our catalogue · Get instant{" "}
          <span className="text-primary font-medium inline-flex items-center gap-1">
            <Sparkles className="h-3 w-3" />
            AI Recommendation
          </span>{" "}
          for any product not in our database
        </p>

        <div className="shadow-lg">
          <SearchBar
            key={query}
            large
            defaultValue={query}
            placeholder="Search or ask AI about any product..."
            onSearch={handleDebouncedSearch}
          />
        </div>

        {!query && searchHistory.length > 0 && (
          <section className="mt-5 text-left" aria-label="Recent searches">
            <div className="flex items-center justify-between mb-2">
              <h2 className="flex items-center gap-2 text-xs font-semibold text-text-muted">
                <History className="h-3.5 w-3.5" /> Recent searches
              </h2>
              <button
                type="button"
                onClick={clearSearchHistory}
                className="text-xs text-text-muted hover:text-text-primary transition-colors"
              >
                Clear history
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {searchHistory.map((term) => (
                <Link
                  key={term}
                  href={`/search?q=${encodeURIComponent(term)}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-pill bg-surface border border-border text-xs text-text-secondary hover:text-text-primary hover:border-primary transition-colors"
                >
                  {term}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Category Filter Pills */}
      {categories.length > 0 && (
        <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-4 mb-6 no-scrollbar text-xs">
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              updateSearchUrl({ category: null });
            }}
            className={`px-3 py-1.5 rounded-pill flex-shrink-0 transition-colors ${
              !category
                ? "bg-primary text-white font-semibold"
                : "bg-surface border border-border text-text-secondary hover:text-text-primary"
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
                updateSearchUrl({ category: cat.slug });
              }}
              className={`px-3 py-1.5 rounded-pill flex-shrink-0 transition-colors ${
                category === cat.slug
                  ? "bg-primary text-white font-semibold"
                  : "bg-surface border border-border text-text-secondary hover:text-text-primary"
              }`}
            >
              {cat.icon} {cat.name}
            </button>
          ))}
        </div>
      )}

      {/* Query Status */}
      {isFiltered && !loading && !error && results.length > 0 && (
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-border text-xs text-text-muted">
          <span>
            {query ? (
              <>
                Search results for:{" "}
                <strong className="text-text-primary">&ldquo;{query}&rdquo;</strong>
              </>
            ) : (
              <>Filtering by category: <strong className="text-text-primary">{category}</strong></>
            )}
          </span>
          <span>
            {total} {total === 1 ? "product" : "products"} found
          </span>
        </div>
      )}

      {/* DB Content */}
      {loading ? (
        <ProductGridSkeleton count={isFiltered ? 8 : 4} />
      ) : error ? (
        <ProductErrorState
          message={error}
          onRetry={() => {
            setLoading(true);
            setError(null);
            setRetryCount((c) => c + 1);
          }}
        />
      ) : results.length > 0 ? (
        isFiltered ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {results.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={(nextPage) => {
                setLoading(true);
                updateSearchUrl({ page: String(nextPage) }, false);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="mt-10"
            />
          </>
        ) : (
          <div className="mt-8">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-text-muted mb-4">
              Trending Products to Explore
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {results.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </div>
        )
      ) : (
        /* No DB results */
        <>
          {/* "Not found" info box — always show */}
          <div className="text-center py-10 px-4 rounded-card bg-surface border border-border max-w-lg mx-auto">
            <div className="text-4xl mb-3">🔍</div>
            <h3 className="text-base font-semibold text-text-primary mb-1">
              {query
                ? `"${query}" not found in our catalogue`
                : category
                  ? "No products found in this category"
                  : "No products available yet"}
            </h3>
            {query && !category ? (
              <p className="text-xs text-text-muted mb-2">
                Get an optional{" "}
                <span className="text-primary font-medium inline-flex items-center gap-1">
                  <Sparkles className="h-3 w-3" />
                  AI Recommendation
                </span>{" "}
                for this product.
              </p>
            ) : (
              <>
                <p className="text-xs text-text-muted mb-6">
                  Try checking for spelling errors, using simpler keywords, or browse our top categories.
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {["iPhone", "Sony", "MacBook", "Dyson", "PlayStation"].map((term) => (
                    <Link
                      key={term}
                      href={`/search?q=${encodeURIComponent(term)}`}
                      onClick={() => setLoading(true)}
                      className="px-3 py-1 text-xs rounded-pill bg-surface-raised border border-border text-text-secondary hover:text-text-primary hover:border-primary transition-colors"
                    >
                      {term}
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* AI Review section — only for text queries without category filter */}
          {showAiSection && (
            aiRequest?.query === query ? (
              <AiProductReviewCard
                query={query}
                loading={aiLoading}
                error={aiError}
                data={aiData}
                onRetry={handleAiRequest}
              />
            ) : (
              <div className="mt-6 flex flex-col items-center gap-3 text-center">
                <p className="text-sm text-text-muted">
                  Want an AI powered review for this product?
                </p>
                <button
                  type="button"
                  onClick={handleAiRequest}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-input bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors"
                >
                  <Sparkles className="h-4 w-4" />
                  Get AI Recommendation
                </button>
              </div>
            )
          )}
        </>
      )}
    </div>
  );
}
