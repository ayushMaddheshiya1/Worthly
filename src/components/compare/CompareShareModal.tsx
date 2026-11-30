"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeftRight,
  X,
  Maximize2,
  Minimize2,
  Info,
  BarChart2,
  Copy,
  Check,
  Share2,
  Mail,
  MessageCircle,
  Printer,
  Sparkles,
  Plus,
  Send,
  Loader2,
  Trophy,
  DollarSign,
  ShieldCheck,
  ThumbsUp,
} from "lucide-react";
import { useCompare } from "@/context/CompareContext";
import StarRating from "@/components/ui/StarRating";
import Button from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils/format";
import { MAX_COMPARE_PRODUCTS } from "@/lib/constants";
import type { ProductComparisonItem } from "@/lib/db/products";
import type { ComparisonIntelligenceResult } from "@/lib/ai/gemini";

type SpecFilterMode = "all" | "similarities" | "differences";

const QUICK_QUESTIONS = [
  "Which product should I buy?",
  "Which has better quality?",
  "Which is best for daily use?",
  "Which product has fewer disadvantages?",
];

export default function CompareShareModal() {
  const {
    selectedProducts,
    isModalOpen,
    closeModal,
    removeProduct,
    clearAll,
    toggleProduct,
  } = useCompare();

  const [expanded, setExpanded] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [filterMode, setFilterMode] = useState<SpecFilterMode>("all");
  const [copied, setCopied] = useState(false);

  // Full product details with specifications
  const [detailedProducts, setDetailedProducts] = useState<ProductComparisonItem[]>([]);
  const [catalog, setCatalog] = useState<ProductComparisonItem[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [showAddDropdown, setShowAddDropdown] = useState(false);

  // Worthly AI Verdict + Q&A inside modal
  const [aiVerdict, setAiVerdict] = useState<ComparisonIntelligenceResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [qaInput, setQaInput] = useState("");
  const [qaAnswer, setQaAnswer] = useState<{ q: string; a: string } | null>(null);
  const [qaLoading, setQaLoading] = useState(false);

  // Fetch full details when modal is open or selectedProducts changes
  useEffect(() => {
    if (!isModalOpen || selectedProducts.length === 0) return;
    const slugs = selectedProducts.map((p) => p.slug);
    const controller = new AbortController();

    Promise.resolve()
      .then(() => {
        if (!controller.signal.aborted) setLoadingDetails(true);
        return Promise.all([
          fetch(
            `/api/products?slugs=${encodeURIComponent(slugs.join(","))}&includeDetails=true`,
            { signal: controller.signal, cache: "no-store" }
          ).then((r) => r.json()),
          fetch("/api/products?limit=20&sort=rating_desc&includeDetails=true", {
            signal: controller.signal,
          }).then((r) => r.json()),
        ]);
      })
      .then(([selJson, catJson]) => {
        if (!controller.signal.aborted) {
          if (selJson.success && Array.isArray(selJson.data)) {
            const bySlug = new Map<string, ProductComparisonItem>(
              selJson.data.map((p: ProductComparisonItem) => [p.slug, p])
            );
            setDetailedProducts(
              slugs
                .map((s) => bySlug.get(s))
                .filter((p): p is ProductComparisonItem => Boolean(p))
            );
          }
          if (catJson.success && Array.isArray(catJson.data)) {
            setCatalog(catJson.data);
          }
          setAiVerdict(null);
          setQaAnswer(null);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoadingDetails(false);
      });

    return () => controller.abort();
  }, [isModalOpen, selectedProducts]);

  // Build unified specification rows
  const specRows = useMemo(() => {
    if (detailedProducts.length === 0) return [];

    const baseRows: { label: string; values: string[] }[] = [
      {
        label: "Brand",
        values: detailedProducts.map((p) => p.brand?.name || "Not Available"),
      },
      {
        label: "Category",
        values: detailedProducts.map((p) => p.category?.name || "Not Available"),
      },
      {
        label: "Price",
        values: detailedProducts.map((p) =>
          p.priceRange?.min !== null && p.priceRange?.min !== undefined
            ? formatPrice(p.priceRange.min, p.priceRange.currency)
            : "Not Available"
        ),
      },
      {
        label: "Customer Rating",
        values: detailedProducts.map((p) =>
          p.ratingStats?.totalReviews > 0
            ? `${p.ratingStats.average.toFixed(1)} ★ (${p.ratingStats.totalReviews} reviews)`
            : "No reviews yet"
        ),
      },
      {
        label: "Availability",
        values: detailedProducts.map(() => "In Stock"),
      },
    ];

    const dynamicKeys = Array.from(
      new Set(detailedProducts.flatMap((p) => Object.keys(p.specifications || {})))
    );

    const dynamicRows = dynamicKeys.map((key) => ({
      label: key,
      values: detailedProducts.map((p) => {
        const val = p.specifications?.[key];
        return val !== undefined && val !== null && String(val).trim() !== ""
          ? String(val)
          : "Not Available";
      }),
    }));

    return [...baseRows, ...dynamicRows].map((row) => {
      const normalized = row.values.map((v) => v.trim().toLowerCase());
      const allAvailable = normalized.every((v) => v !== "not available");
      const isSimilar = allAvailable && new Set(normalized).size === 1;
      return { ...row, isSimilar };
    });
  }, [detailedProducts]);

  const similaritiesCount = useMemo(
    () => specRows.filter((r) => r.isSimilar).length,
    [specRows]
  );

  const visibleRows = useMemo(() => {
    if (filterMode === "similarities") return specRows.filter((r) => r.isSimilar);
    if (filterMode === "differences") return specRows.filter((r) => !r.isSimilar);
    return specRows;
  }, [specRows, filterMode]);

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    const slugs = selectedProducts.map((p) => p.slug).join(",");
    return `${window.location.origin}/products?cmprshr=${encodeURIComponent(slugs)}`;
  }, [selectedProducts]);

  if (!isModalOpen) return null;

  const handleCopyLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Worthly Product Comparison",
          text: `Compare ${selectedProducts.map((p) => p.name).join(" vs ")} on Worthly`,
          url: shareUrl,
        });
      } catch {
        // user cancelled
      }
    } else {
      handleCopyLink();
    }
  };

  const handleGenerateAiVerdict = async () => {
    if (detailedProducts.length < 2) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch("/api/ai/compare-intelligence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slugs: detailedProducts.map((p) => p.slug) }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Unable to generate AI verdict.");
      }
      setAiVerdict(json.intelligence);
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : "AI analysis unavailable.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleAskQuestion = async (questionText: string) => {
    const q = questionText.trim();
    if (!q || detailedProducts.length < 2) return;
    setQaLoading(true);
    setQaAnswer(null);
    try {
      const res = await fetch("/api/ai/compare-qa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slugs: detailedProducts.map((p) => p.slug),
          question: q,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to answer question.");
      }
      setQaAnswer({ q, a: json.answer });
      setQaInput("");
    } catch (err: unknown) {
      setQaAnswer({
        q,
        a: err instanceof Error ? err.message : "Unable to generate answer right now.",
      });
    } finally {
      setQaLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-2 sm:p-4 animate-fade-in print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-label="Compare & Share Products"
    >
      <div
        className={`relative bg-white border border-border rounded-card shadow-2xl flex flex-col overflow-hidden transition-all duration-200 ${
          expanded
            ? "w-full h-full max-w-none max-h-none rounded-none sm:rounded-card"
            : "w-full max-w-5xl max-h-[92vh]"
        }`}
      >
        {/* ================================================================
            MODAL HEADER
            ================================================================ */}
        <div className="px-5 sm:px-7 pt-5 pb-4 border-b border-border bg-white flex-shrink-0">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <ArrowLeftRight className="h-5 w-5 text-text-primary" />
              <h2 className="text-base sm:text-lg font-bold text-text-primary">
                Compare &amp; Share
              </h2>
            </div>

            <div className="flex items-center gap-2 relative">
              <button
                type="button"
                onClick={() => setExpanded((e) => !e)}
                className="h-8 w-8 rounded-full border border-border text-text-secondary hover:text-text-primary hover:bg-surface-raised flex items-center justify-center transition-colors print:hidden"
                title={expanded ? "Minimize modal" : "Expand modal"}
                aria-label={expanded ? "Minimize modal" : "Expand modal"}
              >
                {expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => setShowInfo((s) => !s)}
                className="h-8 w-8 rounded-full border border-border text-text-secondary hover:text-text-primary hover:bg-surface-raised flex items-center justify-center transition-colors print:hidden"
                title="Comparison details"
                aria-label="Comparison info"
              >
                <Info className="h-4 w-4" />
              </button>

              {showInfo && (
                <div className="absolute right-8 top-10 z-20 w-64 p-3 rounded-card bg-white border border-border shadow-xl text-xs text-text-secondary">
                  Select 2 to 4 products to compare specifications side-by-side. Differences are highlighted automatically, and missing specs show &ldquo;Not Available&rdquo;.
                </div>
              )}

              <button
                type="button"
                onClick={closeModal}
                className="h-8 w-8 rounded-full border border-border text-text-secondary hover:text-danger hover:bg-red-50 flex items-center justify-center transition-colors print:hidden"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xl sm:text-2xl font-extrabold text-text-primary mr-2">
                {selectedProducts.length} Products
              </span>

              <button
                type="button"
                onClick={() =>
                  setFilterMode((m) => (m === "similarities" ? "all" : "similarities"))
                }
                className={`px-3 py-1.5 rounded-input text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  filterMode === "similarities"
                    ? "bg-primary text-white shadow-sm"
                    : "bg-slate-900 text-white hover:bg-slate-800"
                }`}
              >
                <BarChart2 className="h-3.5 w-3.5" />
                <span>Show similarities ({similaritiesCount})</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setFilterMode((m) => (m === "differences" ? "all" : "differences"))
                }
                className={`px-3 py-1.5 rounded-input text-xs font-medium border transition-colors ${
                  filterMode === "differences"
                    ? "bg-primary/10 border-primary text-primary font-semibold"
                    : "bg-white border-border text-text-secondary hover:text-text-primary"
                }`}
              >
                Show differences
              </button>

              {filterMode !== "all" && (
                <button
                  type="button"
                  onClick={() => setFilterMode("all")}
                  className="text-xs text-primary hover:underline font-medium"
                >
                  Show all
                </button>
              )}
            </div>

            <div className="flex items-center gap-3 print:hidden">
              {selectedProducts.length < MAX_COMPARE_PRODUCTS && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowAddDropdown((s) => !s)}
                    className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add product</span>
                  </button>
                  {showAddDropdown && (
                    <div className="absolute right-0 mt-2 w-60 max-h-56 overflow-y-auto rounded-card bg-white border border-border shadow-xl py-1 z-30">
                      {catalog
                        .filter((c) => !selectedProducts.some((s) => s.slug === c.slug))
                        .map((item) => (
                          <button
                            key={item._id}
                            type="button"
                            onClick={() => {
                              toggleProduct(item);
                              setShowAddDropdown(false);
                            }}
                            className="w-full text-left px-3 py-2 text-xs text-text-primary hover:bg-surface-raised truncate"
                          >
                            {item.name}
                          </button>
                        ))}
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={clearAll}
                className="text-xs font-medium text-text-secondary hover:text-danger inline-flex items-center gap-1 transition-colors"
              >
                <X className="h-3.5 w-3.5" />
                <span>Remove all products</span>
              </button>
            </div>
          </div>
        </div>

        {/* ================================================================
            SCROLLABLE CONTENT BODY
            ================================================================ */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-8">
          {selectedProducts.length < 2 ? (
            <div className="py-16 text-center space-y-3">
              <p className="text-sm font-semibold text-text-primary">
                Select at least 2 products to compare side-by-side.
              </p>
              <Button variant="primary" size="sm" onClick={closeModal}>
                Browse Products
              </Button>
            </div>
          ) : (
            <>
              {/* Product Columns Header (Horizontally Scrollable on Mobile) */}
              <div className="overflow-x-auto pb-2">
                <div
                  className="grid gap-4 min-w-[580px]"
                  style={{
                    gridTemplateColumns: `repeat(${detailedProducts.length || selectedProducts.length}, minmax(170px, 1fr))`,
                  }}
                >
                  {(detailedProducts.length > 0 ? detailedProducts : selectedProducts).map(
                    (product) => {
                      const discountPct =
                        product.priceRange?.min &&
                        product.priceRange?.max &&
                        product.priceRange.max > product.priceRange.min
                          ? Math.round(
                              ((product.priceRange.max - product.priceRange.min) /
                                product.priceRange.max) *
                                100
                            )
                          : 0;

                      return (
                        <div
                          key={product._id}
                          className="relative flex items-start gap-3 p-3 rounded-card bg-surface-raised/50 border border-border"
                        >
                          <div className="relative h-16 w-16 rounded-lg bg-white border border-border overflow-hidden flex-shrink-0">
                            {product.thumbnail ? (
                              <Image
                                src={product.thumbnail}
                                alt={product.name}
                                fill
                                className="object-contain p-1"
                              />
                            ) : (
                              <span className="flex items-center justify-center h-full text-xl">
                                📦
                              </span>
                            )}
                          </div>

                          <div className="min-w-0 flex-1 pr-5">
                            <span className="text-2xs font-semibold text-primary uppercase block">
                              {product.brand?.name}
                            </span>
                            <h3 className="text-xs font-bold text-text-primary line-clamp-2 leading-snug">
                              {product.name}
                            </h3>
                            <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-extrabold text-text-primary">
                                {product.priceRange?.min !== null &&
                                product.priceRange?.min !== undefined
                                  ? formatPrice(
                                      product.priceRange.min,
                                      product.priceRange.currency
                                    )
                                  : "N/A"}
                              </span>
                              {discountPct > 0 && (
                                <span className="text-2xs text-success font-semibold">
                                  -{discountPct}%
                                </span>
                              )}
                            </div>
                            <div className="mt-1 flex items-center gap-1">
                              <StarRating rating={product.ratingStats?.average || 0} size="sm" />
                              <span className="text-2xs text-text-muted">
                                ({product.ratingStats?.totalReviews || 0})
                              </span>
                            </div>
                            <Link
                              href={`/products/${product.slug}`}
                              onClick={closeModal}
                              className="inline-block mt-1.5 text-2xs font-semibold text-text-primary underline hover:text-primary"
                            >
                              Shop now
                            </Link>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeProduct(product.slug)}
                            className="absolute top-2 right-2 h-6 w-6 rounded-full hover:bg-red-50 text-text-muted hover:text-danger flex items-center justify-center transition-colors print:hidden"
                            aria-label={`Remove ${product.name}`}
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>

              {/* Specifications Comparison Section */}
              <div>
                <h3 className="text-base font-bold text-text-primary mb-3">
                  Specifications
                </h3>

                {loadingDetails ? (
                  <div className="space-y-3 animate-pulse">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="h-12 rounded bg-surface-raised" />
                    ))}
                  </div>
                ) : visibleRows.length === 0 ? (
                  <p className="text-xs text-text-muted py-6 text-center bg-surface-raised rounded-card">
                    No specifications match the selected filter.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <div className="min-w-[580px] divide-y divide-border border-t border-b border-border">
                      {visibleRows.map((row, rIdx) => (
                        <React.Fragment key={row.label}>
                          <div
                            className={`grid gap-4 py-3.5 px-2 transition-colors ${
                              !row.isSimilar && filterMode === "all"
                                ? "bg-amber-50/40"
                                : "bg-white"
                            }`}
                            style={{
                              gridTemplateColumns: `repeat(${detailedProducts.length}, minmax(170px, 1fr))`,
                            }}
                          >
                            {row.values.map((val, cIdx) => (
                              <div key={cIdx} className="min-w-0">
                                <span className="text-2xs font-medium text-text-muted block mb-0.5">
                                  {row.label}
                                </span>
                                <span
                                  className={`text-xs font-bold break-words ${
                                    val === "Not Available"
                                      ? "text-text-muted font-normal italic"
                                      : "text-text-primary"
                                  }`}
                                >
                                  {val}
                                </span>
                              </div>
                            ))}
                          </div>
                          {/* Diagonal striped separator accent matching reference image */}
                          {rIdx === 2 && (
                            <div
                              className="h-2.5 w-full opacity-20"
                              style={{
                                backgroundImage:
                                  "repeating-linear-gradient(-45deg, #0f172a, #0f172a 2px, transparent 2px, transparent 6px)",
                              }}
                            />
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Worthly AI Verdict + Interactive Q&A */}
              <div className="p-5 rounded-card bg-surface-raised border border-primary/25 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="h-8 w-8 rounded-input bg-primary/15 text-primary flex items-center justify-center">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-text-primary">
                        Worthly AI Verdict
                      </h3>
                      <p className="text-2xs text-text-muted">
                        On-demand comparison insights grounded in real specs &amp; customer reviews
                      </p>
                    </div>
                  </div>

                  {!aiVerdict && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleGenerateAiVerdict}
                      disabled={aiLoading || detailedProducts.length < 2}
                    >
                      {aiLoading ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Analyzing...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Generate Worthly AI Verdict</span>
                        </>
                      )}
                    </Button>
                  )}
                </div>

                {aiError && (
                  <p className="text-xs text-danger bg-red-50 border border-red-200 rounded-input p-2.5">
                    {aiError}
                  </p>
                )}

                {aiVerdict && (
                  <div className="space-y-4 pt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div className="p-3 rounded-card bg-white border border-primary/30">
                        <div className="text-2xs font-bold text-primary flex items-center gap-1 mb-1">
                          <Trophy className="h-3.5 w-3.5" /> Best Overall
                        </div>
                        <div className="text-xs font-bold text-text-primary">
                          {aiVerdict.comparisonVerdict.finalRecommendation.winnerProductName}
                        </div>
                        <p className="text-2xs text-text-muted mt-1 line-clamp-3">
                          {aiVerdict.comparisonVerdict.finalRecommendation.rationale}
                        </p>
                      </div>

                      <div className="p-3 rounded-card bg-white border border-border">
                        <div className="text-2xs font-bold text-success flex items-center gap-1 mb-1">
                          <ThumbsUp className="h-3.5 w-3.5" /> Best Feedback
                        </div>
                        <div className="text-xs font-bold text-text-primary">
                          {aiVerdict.comparisonVerdict.betterFeedbackProduct.productName}
                        </div>
                        <p className="text-2xs text-text-muted mt-1 line-clamp-3">
                          {aiVerdict.comparisonVerdict.betterFeedbackProduct.reason}
                        </p>
                      </div>

                      <div className="p-3 rounded-card bg-white border border-border">
                        <div className="text-2xs font-bold text-primary flex items-center gap-1 mb-1">
                          <ShieldCheck className="h-3.5 w-3.5" /> Fewer Complaints
                        </div>
                        <div className="text-xs font-bold text-text-primary">
                          {aiVerdict.comparisonVerdict.fewerComplaintsProduct.productName}
                        </div>
                        <p className="text-2xs text-text-muted mt-1 line-clamp-3">
                          {aiVerdict.comparisonVerdict.fewerComplaintsProduct.reason}
                        </p>
                      </div>

                      <div className="p-3 rounded-card bg-white border border-border">
                        <div className="text-2xs font-bold text-amber-600 flex items-center gap-1 mb-1">
                          <DollarSign className="h-3.5 w-3.5" /> Best Value
                        </div>
                        <div className="text-xs font-bold text-text-primary">
                          {aiVerdict.comparisonVerdict.betterValueProduct.productName}
                        </div>
                        <p className="text-2xs text-text-muted mt-1 line-clamp-3">
                          {aiVerdict.comparisonVerdict.betterValueProduct.reason}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Quick Questions & Interactive Input */}
                <div className="pt-3 border-t border-border space-y-3 print:hidden">
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        disabled={qaLoading}
                        onClick={() => handleAskQuestion(q)}
                        className="px-2.5 py-1 rounded-pill bg-white border border-border text-2xs font-medium text-text-secondary hover:border-primary hover:text-primary transition-colors disabled:opacity-50"
                      >
                        {q}
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleAskQuestion(qaInput);
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={qaInput}
                      onChange={(e) => setQaInput(e.target.value)}
                      placeholder="Ask Worthly AI a question about these products..."
                      className="flex-1 h-9 px-3 rounded-input bg-white border border-border text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary"
                    />
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={qaLoading || qaInput.trim().length < 3}
                    >
                      {qaLoading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Send className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </form>

                  {qaAnswer && (
                    <div className="p-3.5 rounded-card bg-white border border-primary/25 text-xs space-y-1">
                      <div className="font-semibold text-primary">Q: {qaAnswer.q}</div>
                      <p className="text-text-secondary leading-relaxed">{qaAnswer.a}</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* ================================================================
            SHARE COMPARISON FOOTER (Exact Reference Image Layout)
            ================================================================ */}
        <div className="px-5 sm:px-7 py-4 border-t border-border bg-white flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-shrink-0 print:hidden">
          <div className="flex-1 flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              aria-label="Shareable comparison link"
              className="flex-1 h-9 px-3 rounded-input bg-surface-raised border border-border text-xs text-text-secondary focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCopyLink}
              className="h-9 px-4 rounded-input border border-border bg-white hover:bg-surface-raised text-xs font-semibold text-text-primary inline-flex items-center gap-1.5 transition-colors flex-shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-success" />
                  <span className="text-success">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy link for sharing</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 justify-end">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `Compare these products on Worthly: ${shareUrl}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="h-9 w-9 rounded-input border border-border hover:border-emerald-500 hover:text-emerald-600 flex items-center justify-center text-text-secondary transition-colors"
              title="Share via WhatsApp"
              aria-label="Share via WhatsApp"
            >
              <MessageCircle className="h-4 w-4" />
            </a>

            <a
              href={`mailto:?subject=${encodeURIComponent(
                "Worthly Product Comparison"
              )}&body=${encodeURIComponent(`Check out this comparison on Worthly: ${shareUrl}`)}`}
              className="h-9 w-9 rounded-input border border-border hover:border-primary hover:text-primary flex items-center justify-center text-text-secondary transition-colors"
              title="Share via Email"
              aria-label="Share via Email"
            >
              <Mail className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={handleNativeShare}
              className="h-9 w-9 rounded-input border border-border hover:border-primary hover:text-primary flex items-center justify-center text-text-secondary transition-colors"
              title="Share via device"
              aria-label="Native Share"
            >
              <Share2 className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="h-9 px-3 rounded-input border border-border hover:border-primary hover:text-primary text-xs font-medium text-text-secondary inline-flex items-center gap-1.5 transition-colors"
              title="Download Comparison as PDF"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
