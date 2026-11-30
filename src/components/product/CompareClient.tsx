"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Scale,
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  AlertTriangle,
  Plus,
  X,
} from "lucide-react";
import StarRating from "@/components/ui/StarRating";
import Button from "@/components/ui/Button";
import {
  ProductEmptyState,
  ProductErrorState,
  ProductGridSkeleton,
} from "@/components/product/ProductCardSkeleton";
import { MAX_COMPARE_PRODUCTS } from "@/lib/constants";
import type { ProductComparisonItem } from "@/lib/db/products";
import { formatPrice } from "@/lib/utils/format";
import ComparisonIntelligenceDashboard from "@/components/compare/ComparisonIntelligenceDashboard";
import type { ComparisonIntelligenceResult } from "@/lib/ai/gemini";
import type { EnrichedReviewDTO } from "@/lib/db/reviews";

function parseRequestedSlugs(searchParams: URLSearchParams): string[] {
  const combined = searchParams.get("products");
  if (combined) {
    return Array.from(
      new Set(
        combined
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      )
    ).slice(0, MAX_COMPARE_PRODUCTS);
  }

  const individual = [
    searchParams.get("p1"),
    searchParams.get("p2"),
    searchParams.get("p3"),
  ]
    .map((s) => (s || "").trim())
    .filter(Boolean);

  return Array.from(new Set(individual)).slice(0, MAX_COMPARE_PRODUCTS);
}

export default function CompareClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const requestedSlugs = useMemo(
    () => parseRequestedSlugs(searchParams),
    [searchParams]
  );

  const [catalog, setCatalog] = useState<ProductComparisonItem[]>([]);
  const [compared, setCompared] = useState<ProductComparisonItem[]>([]);
  const [missingSlugs, setMissingSlugs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      const catalogRes = await fetch(
        "/api/products?limit=50&sort=rating_desc&includeDetails=true",
        { signal: controller.signal, cache: "no-store" }
      );
      const catalogJson = await catalogRes.json();
      if (!catalogRes.ok || !catalogJson.success) {
        throw new Error(catalogJson.message || "Failed to load products for comparison");
      }

      const allProducts: ProductComparisonItem[] = catalogJson.data || [];
      setCatalog(allProducts);

      if (requestedSlugs.length > 0) {
        const slugRes = await fetch(
          `/api/products?slugs=${encodeURIComponent(requestedSlugs.join(","))}&includeDetails=true`,
          { signal: controller.signal, cache: "no-store" }
        );
        const slugJson = await slugRes.json();
        if (!slugRes.ok || !slugJson.success) {
          throw new Error(slugJson.message || "Failed to load selected products");
        }

        const fetched: ProductComparisonItem[] = slugJson.data || [];
        const fetchedBySlug = new Map(fetched.map((p) => [p.slug, p]));

        const ordered = requestedSlugs
          .map((s) => fetchedBySlug.get(s))
          .filter((p): p is ProductComparisonItem => Boolean(p));

        const missing = requestedSlugs.filter((s) => !fetchedBySlug.has(s));

        if (ordered.length === 1 && allProducts.length > 1) {
          const partner = allProducts.find((p) => p.slug !== ordered[0].slug);
          if (partner) ordered.push(partner);
        }

        setCompared(ordered);
        setMissingSlugs(missing);
      } else {
        setCompared(allProducts.slice(0, 2));
        setMissingSlugs([]);
      }

      setError(null);
    }

    load()
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error ? err.message : "Unable to load comparison data"
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [requestedSlugs, retryCount]);

  // AI Comparison Intelligence State
  const [intelligence, setIntelligence] = useState<ComparisonIntelligenceResult | null>(null);
  const [reviewsByProduct, setReviewsByProduct] = useState<Record<string, EnrichedReviewDTO[]>>({});
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiRetryCount, setAiRetryCount] = useState(0);

  useEffect(() => {
    if (compared.length < 2) return;

    const controller = new AbortController();
    const slugs = compared.map((p) => p.slug);

    fetch("/api/ai/compare-intelligence", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slugs }),
      signal: controller.signal,
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to generate comparison intelligence");
        }
        if (!controller.signal.aborted) {
          setIntelligence(json.intelligence);
          setReviewsByProduct(json.reviewsByProductId || {});
          setAiError(null);
          setAiLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (!controller.signal.aborted) {
          setAiError(err instanceof Error ? err.message : "AI Analysis failed to load");
          setAiLoading(false);
        }
      });

    return () => controller.abort();
  }, [compared, aiRetryCount]);

  const syncSlugsToUrl = (slugs: string[]) => {
    setLoading(true);
    if (slugs.length === 0) {
      router.push("/compare", { scroll: false });
      return;
    }
    router.push(`/compare?products=${encodeURIComponent(slugs.join(","))}`, {
      scroll: false,
    });
  };

  const handleSelectSlug = (index: number, newSlug: string) => {
    if (!newSlug) return;
    const current = compared.map((p) => p.slug);
    current[index] = newSlug;
    const unique = Array.from(new Set(current)).slice(0, MAX_COMPARE_PRODUCTS);
    syncSlugsToUrl(unique);
  };

  const handleAddSlot = () => {
    if (compared.length >= MAX_COMPARE_PRODUCTS) return;
    const unused = catalog.find(
      (item) => !compared.some((c) => c.slug === item.slug)
    );
    if (!unused) return;
    syncSlugsToUrl([...compared.map((c) => c.slug), unused.slug]);
  };

  const handleRemoveSlot = (slugToRemove: string) => {
    if (compared.length <= 2) return;
    syncSlugsToUrl(
      compared.filter((c) => c.slug !== slugToRemove).map((c) => c.slug)
    );
  };

  const specKeys = useMemo(
    () =>
      Array.from(
        new Set(compared.flatMap((p) => Object.keys(p.specifications || {})))
      ),
    [compared]
  );

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors mb-4"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Products</span>
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-surface-raised border border-border text-xs text-primary font-medium mb-2">
              <Scale className="h-3.5 w-3.5" />
              <span>Head-to-Head Comparison</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
              Compare Products
            </h1>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              Side-by-side evaluation of specifications, community feedback, and AI consensus
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!loading && !error && compared.length >= 2 && (
              <a href="#ai-verdict">
                <Button variant="outline" size="sm">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  AI Verdict & Reviews ↓
                </Button>
              </a>
            )}
            {!loading &&
              !error &&
              compared.length < MAX_COMPARE_PRODUCTS &&
              catalog.length > compared.length && (
                <Button variant="secondary" size="sm" onClick={handleAddSlot}>
                  <Plus className="h-3.5 w-3.5" />
                  Add Product ({compared.length}/{MAX_COMPARE_PRODUCTS})
                </Button>
              )}
          </div>
        </div>
      </div>

      {/* Missing / Deleted Products Warning */}
      {missingSlugs.length > 0 && (
        <div className="mb-6 p-3.5 rounded-input bg-warning/10 border border-warning/30 flex items-center gap-2.5 text-xs text-warning">
          <AlertTriangle className="h-4 w-4 flex-shrink-0" />
          <span>
            Some requested products are no longer available or could not be found:{" "}
            <strong>{missingSlugs.join(", ")}</strong>
          </span>
        </div>
      )}

      {loading ? (
        <ProductGridSkeleton count={2} columnsClass="grid-cols-1 sm:grid-cols-2 gap-6" />
      ) : error ? (
        <ProductErrorState
          message={error}
          onRetry={() => {
            setLoading(true);
            setError(null);
            setRetryCount((c) => c + 1);
          }}
        />
      ) : compared.length === 0 ? (
        <ProductEmptyState
          title="No products available to compare"
          description="Add or seed products in MongoDB to compare specifications and community ratings."
          action={
            <Link href="/products">
              <Button variant="primary" size="sm">
                Browse Products
              </Button>
            </Link>
          }
        />
      ) : (
        <>
          {/* AI Comparison Summary Box */}
          <div className="p-6 rounded-card bg-surface border border-primary/30 mb-8 shadow-glow">
            <div className="flex items-center gap-2 mb-3">
              <div className="h-7 w-7 rounded-input bg-primary/20 text-primary flex items-center justify-center">
                <Sparkles className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-bold text-text-primary">
                Community & AI Summary Highlights
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-text-secondary leading-relaxed mb-4">
              Comparing{" "}
              {compared.map((p, idx) => (
                <span key={p._id}>
                  <strong>{p.name}</strong>
                  {idx < compared.length - 1 ? " vs. " : ""}
                </span>
              ))}
              . Below is each product&apos;s community rating, summarized strengths, and reported drawbacks from MongoDB.
            </p>
            <div
              className={`grid grid-cols-1 gap-3 text-xs ${
                compared.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"
              }`}
            >
              {compared.map((p) => (
                <div
                  key={p._id}
                  className="p-3 rounded-input bg-surface-raised border border-border"
                >
                  <span className="font-semibold text-primary block mb-1">
                    {p.brand.name} — {p.ratingStats.average.toFixed(1)}★
                  </span>
                  <p className="text-2xs text-text-muted leading-relaxed">
                    {p.aiSummary?.summary || p.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Comparison Table */}
          <div className="rounded-card bg-surface border border-border overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-border bg-surface-raised">
                  <th className="p-4 w-1/4 text-xs font-semibold text-text-muted uppercase tracking-wider align-top">
                    Feature / Spec
                  </th>
                  {compared.map((product, index) => {
                    const winnerName =
                      intelligence?.comparisonVerdict?.finalRecommendation?.winnerProductName?.toLowerCase() || "";
                    const isWinner =
                      Boolean(winnerName) &&
                      (product.name.toLowerCase().includes(winnerName) ||
                        winnerName.includes(product.name.toLowerCase()));

                    return (
                    <th
                      key={product._id}
                      className={`p-4 align-top transition-colors ${
                        isWinner ? "bg-primary/[0.06] ring-2 ring-inset ring-primary/30" : ""
                      }`}
                    >
                      <div className="space-y-3">
                        {isWinner && (
                          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-pill bg-primary text-white text-2xs font-bold shadow-sm">
                            🏆 {intelligence?.comparisonVerdict?.finalRecommendation?.badge || "Top Pick"}
                          </div>
                        )}
                        {/* Product Selector + Remove */}
                        <div className="flex items-center gap-2">
                          <select
                            value={product.slug}
                            onChange={(e) => handleSelectSlug(index, e.target.value)}
                            aria-label={`Select product ${index + 1}`}
                            className="flex-1 min-w-0 h-8 px-2 rounded-input bg-surface border border-border text-xs font-normal text-text-primary focus:outline-none focus:border-primary"
                          >
                            {catalog.map((item) => (
                              <option
                                key={item._id}
                                value={item.slug}
                                disabled={
                                  item.slug !== product.slug &&
                                  compared.some((c) => c.slug === item.slug)
                                }
                              >
                                {item.name}
                              </option>
                            ))}
                          </select>
                          {compared.length > 2 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveSlot(product.slug)}
                              className="h-8 w-8 rounded-input bg-surface border border-border text-text-muted hover:text-danger flex items-center justify-center flex-shrink-0"
                              aria-label={`Remove ${product.name} from comparison`}
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>

                        <div
                          style={{ position: "relative" }}
                          className="relative h-32 w-full rounded-input bg-surface border border-border overflow-hidden"
                        >
                          {product.thumbnail ? (
                            <Image
                              src={product.thumbnail}
                              alt={product.name}
                              fill
                              className="object-contain p-2"
                            />
                          ) : (
                            <div className="flex items-center justify-center h-full text-text-muted text-3xl">
                              📦
                            </div>
                          )}
                        </div>
                        <div>
                          <span className="text-2xs font-semibold text-primary uppercase">
                            {product.brand.name}
                          </span>
                          <h3 className="font-semibold text-sm text-text-primary line-clamp-2">
                            {product.name}
                          </h3>
                          <div className="flex items-center gap-1.5 mt-1.5">
                            <StarRating rating={product.ratingStats.average} size="sm" />
                            <span className="text-xs font-bold text-text-primary">
                              {product.ratingStats.average.toFixed(1)}
                            </span>
                            <span className="text-2xs text-text-muted">
                              ({product.ratingStats.totalReviews})
                            </span>
                          </div>
                          <div className="mt-2 text-sm font-bold text-text-primary">
                            {product.priceRange.min !== null &&
                              formatPrice(
                                product.priceRange.min,
                                product.priceRange.currency
                              )}
                          </div>
                        </div>
                        <Link href={`/products/${product.slug}`} className="block">
                          <Button variant="secondary" size="sm" fullWidth>
                            Full Review
                          </Button>
                        </Link>
                      </div>
                    </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs sm:text-sm">
                {/* Community Rating */}
                <tr>
                  <td className="p-4 font-medium text-text-secondary bg-surface-raised/40">
                    Community Rating
                  </td>
                  {compared.map((p) => (
                    <td key={p._id} className="p-4 text-text-primary">
                      <div className="font-semibold">
                        {p.ratingStats.average.toFixed(1)} / 5.0
                      </div>
                      <div className="text-2xs text-text-muted">
                        {p.ratingStats.totalReviews} verified reviews
                      </div>
                    </td>
                  ))}
                </tr>

                {/* Pros Comparison */}
                <tr>
                  <td className="p-4 font-medium text-text-secondary bg-surface-raised/40">
                    Top Advantages
                  </td>
                  {compared.map((p) => {
                    const pros = p.aiSummary?.pros || [];
                    return (
                      <td key={p._id} className="p-4">
                        {pros.length > 0 ? (
                          <ul className="space-y-1 text-xs text-text-secondary">
                            {pros.slice(0, 3).map((pro, i) => (
                              <li key={i} className="flex items-start gap-1.5">
                                <CheckCircle2 className="h-3.5 w-3.5 text-success flex-shrink-0 mt-0.5" />
                                <span>{pro}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-xs text-text-muted">No summary pros yet</span>
                        )}
                      </td>
                    );
                  })}
                </tr>

                {/* Cons Comparison */}
                <tr>
                  <td className="p-4 font-medium text-text-secondary bg-surface-raised/40">
                    Reported Drawbacks
                  </td>
                  {compared.map((p) => {
                    const cons = p.aiSummary?.cons || [];
                    return (
                      <td key={p._id} className="p-4">
                        {cons.length > 0 ? (
                          <ul className="space-y-1 text-xs text-text-secondary">
                            {cons.slice(0, 3).map((con, i) => (
                              <li key={i} className="flex items-start gap-1.5">
                                <XCircle className="h-3.5 w-3.5 text-danger flex-shrink-0 mt-0.5" />
                                <span>{con}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-xs text-text-muted">No summary cons yet</span>
                        )}
                      </td>
                    );
                  })}
                </tr>

                {/* Specifications */}
                {specKeys.map((key) => (
                  <tr key={key}>
                    <td className="p-4 font-medium text-text-secondary bg-surface-raised/40">
                      {key}
                    </td>
                    {compared.map((p) => (
                      <td key={p._id} className="p-4 text-text-primary">
                        {p.specifications?.[key] !== undefined
                          ? String(p.specifications[key])
                          : "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Detailed AI Review Analysis, Sentiment & Worthly AI Verdict */}
          <ComparisonIntelligenceDashboard
            products={compared}
            intelligence={intelligence}
            reviewsByProduct={reviewsByProduct}
            loading={aiLoading}
            error={aiError}
            onRetry={() => setAiRetryCount((c) => c + 1)}
          />
        </>
      )}
    </div>
  );
}
