"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Sparkles,
  Trophy,
  ThumbsUp,
  Heart,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  TrendingUp,
  UserCheck,
  DollarSign,
  Award,
  RefreshCw,
  Loader2,
  CheckCircle,
  ArrowUpDown,
  MessageSquare,
} from "lucide-react";
import StarRating from "@/components/ui/StarRating";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import { formatDate, formatPrice } from "@/lib/utils/format";
import type { ProductComparisonItem } from "@/lib/db/products";
import type { ComparisonIntelligenceResult } from "@/lib/ai/gemini";
import type { EnrichedReviewDTO } from "@/lib/db/reviews";

interface ComparisonIntelligenceDashboardProps {
  products: ProductComparisonItem[];
  intelligence: ComparisonIntelligenceResult | null;
  reviewsByProduct: Record<string, EnrichedReviewDTO[]>;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export default function ComparisonIntelligenceDashboard({
  products,
  intelligence,
  reviewsByProduct,
  loading,
  error,
  onRetry,
}: ComparisonIntelligenceDashboardProps) {
  // Sort reviews filter state per product: Record<productId, "helpful" | "rating_desc" | "rating_asc" | "recent">
  const [reviewSorts, setReviewSorts] = useState<
    Record<string, "helpful" | "rating_desc" | "rating_asc" | "recent">
  >({});

  const handleSortChange = (
    productId: string,
    sort: "helpful" | "rating_desc" | "rating_asc" | "recent"
  ) => {
    setReviewSorts((prev) => ({ ...prev, [productId]: sort }));
  };

  // Sort reviews for each product based on selected sort
  const sortedReviewsMap = useMemo(() => {
    const map: Record<string, EnrichedReviewDTO[]> = {};
    products.forEach((p) => {
      const list = [...(reviewsByProduct[p._id] || [])];
      const sort = reviewSorts[p._id] || "helpful";
      list.sort((a, b) => {
        if (sort === "helpful") return (b.helpfulVotes || 0) - (a.helpfulVotes || 0);
        if (sort === "rating_desc") return b.rating - a.rating;
        if (sort === "rating_asc") return a.rating - b.rating;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      map[p._id] = list;
    });
    return map;
  }, [products, reviewsByProduct, reviewSorts]);

  const columnGridClass = useMemo(() => {
    if (products.length === 2) return "grid-cols-1 md:grid-cols-2";
    if (products.length === 3) return "grid-cols-1 md:grid-cols-3";
    return "grid-cols-1 md:grid-cols-2 lg:grid-cols-4";
  }, [products.length]);

  return (
    <div className="space-y-12 mt-12">
      {/* =========================================================================
          SECTION 8 & 9: WORTHLY AI VERDICT & FINAL RECOMMENDATION (HERO SPOTLIGHT)
          ========================================================================= */}
      <section className="scroll-mt-24" id="ai-verdict">
        {loading ? (
          <div className="p-8 rounded-card bg-surface border border-primary/30 shadow-sm animate-pulse space-y-4">
            <div className="flex items-center gap-3">
              <Loader2 className="h-6 w-6 text-primary animate-spin" />
              <div>
                <h3 className="text-base font-bold text-text-primary">
                  Synthesizing Worthly AI Verdict…
                </h3>
                <p className="text-xs text-text-muted">
                  Analyzing community reviews, failure reports, and specs across {products.length} products
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
              <div className="h-28 rounded bg-surface-raised" />
              <div className="h-28 rounded bg-surface-raised" />
              <div className="h-28 rounded bg-surface-raised" />
            </div>
          </div>
        ) : error ? (
          <div className="p-6 rounded-card bg-surface border border-danger/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-danger flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-text-primary">
                  AI Review Intelligence Currently Unavailable
                </h3>
                <p className="text-xs text-text-muted mt-0.5">{error}</p>
              </div>
            </div>
            <Button variant="secondary" size="sm" onClick={onRetry}>
              <RefreshCw className="h-3.5 w-3.5" />
              Retry AI Analysis
            </Button>
          </div>
        ) : intelligence ? (
          <div className="rounded-card bg-gradient-to-b from-surface-raised to-surface border border-primary/40 shadow-glow p-6 sm:p-8 space-y-8">
            {/* Verdict Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-card bg-primary/20 border border-primary/30 text-primary">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-text-primary tracking-tight">
                      Worthly AI Verdict
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-pill bg-primary/20 border border-primary/30 text-primary text-2xs font-semibold uppercase tracking-wider">
                      AI Analysis by Worthly
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-text-muted mt-1">
                    Multi-factor comparison evaluating real customer feedback, defect reports, and value
                  </p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={onRetry}>
                <RefreshCw className="h-3.5 w-3.5" />
                Re-analyze
              </Button>
            </div>

            {/* Final Recommendation Card (Spotlight) */}
            <div className="p-6 rounded-card bg-primary/10 border border-primary/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2 flex-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-primary text-white text-xs font-bold shadow-sm">
                  <Trophy className="h-3.5 w-3.5" />
                  <span>
                    {intelligence.comparisonVerdict.finalRecommendation.badge || "Recommended Pick"}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-text-primary">
                  {intelligence.comparisonVerdict.finalRecommendation.winnerProductName}
                </h3>
                <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                  {intelligence.comparisonVerdict.finalRecommendation.rationale}
                </p>
              </div>

              {/* Show matching product quick snippet */}
              {(() => {
                const winner = products.find(
                  (p) =>
                    p.name.toLowerCase().includes(
                      intelligence.comparisonVerdict.finalRecommendation.winnerProductName.toLowerCase()
                    ) ||
                    intelligence.comparisonVerdict.finalRecommendation.winnerProductName.toLowerCase().includes(
                      p.name.toLowerCase()
                    )
                );
                if (!winner) return null;
                return (
                  <div className="flex items-center gap-4 p-3 rounded-card bg-surface border border-border flex-shrink-0">
                    {winner.thumbnail && (
                      <div className="relative h-16 w-16 rounded overflow-hidden bg-surface-raised flex-shrink-0">
                        <Image
                          src={winner.thumbnail}
                          alt={winner.name}
                          fill
                          className="object-contain p-1"
                        />
                      </div>
                    )}
                    <div>
                      <span className="text-2xs uppercase font-semibold text-primary">
                        {winner.brand.name}
                      </span>
                      <div className="text-sm font-bold text-text-primary">
                        {winner.priceRange.min !== null &&
                          formatPrice(winner.priceRange.min, winner.priceRange.currency)}
                      </div>
                      <Link href={`/products/${winner.slug}`}>
                        <span className="text-xs text-primary hover:underline font-medium">
                          View details →
                        </span>
                      </Link>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* 4-Pillar Decision Matrix */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Pillar 1: Better Customer Feedback */}
              <div className="p-4 rounded-card bg-surface border border-border space-y-2">
                <div className="flex items-center gap-2 text-success text-xs font-semibold uppercase tracking-wider">
                  <ThumbsUp className="h-4 w-4" />
                  <span>Stronger Feedback</span>
                </div>
                <h4 className="text-sm font-bold text-text-primary">
                  {intelligence.comparisonVerdict.betterFeedbackProduct.productName}
                </h4>
                <p className="text-xs text-text-secondary leading-relaxed">
                  {intelligence.comparisonVerdict.betterFeedbackProduct.reason}
                </p>
              </div>

              {/* Pillar 2: Fewer Complaints */}
              <div className="p-4 rounded-card bg-surface border border-border space-y-2">
                <div className="flex items-center gap-2 text-primary text-xs font-semibold uppercase tracking-wider">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Fewer Complaints</span>
                </div>
                <h4 className="text-sm font-bold text-text-primary">
                  {intelligence.comparisonVerdict.fewerComplaintsProduct.productName}
                </h4>
                <p className="text-xs text-text-secondary leading-relaxed">
                  {intelligence.comparisonVerdict.fewerComplaintsProduct.reason}
                </p>
              </div>

              {/* Pillar 3: Better Value */}
              <div className="p-4 rounded-card bg-surface border border-border space-y-2">
                <div className="flex items-center gap-2 text-warning text-xs font-semibold uppercase tracking-wider">
                  <DollarSign className="h-4 w-4" />
                  <span>Best Value Ratio</span>
                </div>
                <h4 className="text-sm font-bold text-text-primary">
                  {intelligence.comparisonVerdict.betterValueProduct.productName}
                </h4>
                <p className="text-xs text-text-secondary leading-relaxed">
                  {intelligence.comparisonVerdict.betterValueProduct.reason}
                </p>
              </div>

              {/* Pillar 4: Persona Fit */}
              <div className="p-4 rounded-card bg-surface border border-border space-y-2">
                <div className="flex items-center gap-2 text-text-secondary text-xs font-semibold uppercase tracking-wider">
                  <UserCheck className="h-4 w-4" />
                  <span>Ideal Match</span>
                </div>
                <div className="space-y-1.5 text-xs">
                  {intelligence.comparisonVerdict.userFit?.slice(0, 2).map((fit, idx) => (
                    <div key={idx} className="border-b border-border/50 pb-1.5 last:border-0 last:pb-0">
                      <span className="font-semibold text-text-primary block">
                        {fit.productName}:
                      </span>
                      <span className="text-text-muted">{fit.bestFor}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Deep Synthesis Narrative */}
            <div className="p-5 rounded-card bg-surface border border-border space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Synthesis Breakdown
              </h4>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed whitespace-pre-line">
                {intelligence.comparisonVerdict.verdictSummary}
              </p>
              <div className="pt-2 text-2xs text-text-muted flex items-center gap-1.5">
                <Award className="h-3 w-3 text-primary" />
                <span>{intelligence.disclaimer}</span>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      {/* =========================================================================
          SECTION 2: CUSTOMER RATING COMPARISON
          ========================================================================= */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <h3 className="text-lg sm:text-xl font-bold text-text-primary">
            Customer Rating Comparison
          </h3>
        </div>
        <div className={`grid ${columnGridClass} gap-4`}>
          {products.map((p) => {
            const stats = p.ratingStats;
            return (
              <div
                key={p._id}
                className="p-5 rounded-card bg-surface border border-border flex flex-col justify-between"
              >
                <div>
                  <span className="text-2xs font-semibold uppercase text-primary">
                    {p.brand.name}
                  </span>
                  <h4 className="text-sm font-bold text-text-primary mb-3 line-clamp-1">
                    {p.name}
                  </h4>
                  <div className="flex items-baseline gap-3 mb-3">
                    <span className="text-4xl font-extrabold text-text-primary">
                      {stats.average.toFixed(1)}
                    </span>
                    <div>
                      <StarRating rating={stats.average} size="sm" />
                      <span className="text-2xs text-text-muted block mt-0.5">
                        {stats.totalReviews.toLocaleString()} total reviews
                      </span>
                    </div>
                  </div>
                </div>

                {/* Rating Distribution Mini Stack */}
                <div className="space-y-1 pt-3 border-t border-border text-2xs">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = stats.distribution[star as keyof typeof stats.distribution] || 0;
                    const pct = stats.totalReviews > 0 ? Math.round((count / stats.totalReviews) * 100) : 0;
                    return (
                      <div key={star} className="flex items-center gap-2 text-text-muted">
                        <span className="w-4 text-right">{star}★</span>
                        <div className="flex-1 h-1.5 rounded-full bg-surface-raised overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-7 text-right">{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: POSITIVE VS NEGATIVE REVIEW ANALYSIS (SENTIMENT DISTRIBUTION)
          ========================================================================= */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-primary" />
            <h3 className="text-lg sm:text-xl font-bold text-text-primary">
              Sentiment Distribution
            </h3>
          </div>
          <div className="flex items-center gap-3 text-2xs">
            <span className="flex items-center gap-1 text-success">
              <span className="h-2 w-2 rounded-full bg-success" /> Positive
            </span>
            <span className="flex items-center gap-1 text-text-muted">
              <span className="h-2 w-2 rounded-full bg-surface-raised border border-border" /> Neutral
            </span>
            <span className="flex items-center gap-1 text-danger">
              <span className="h-2 w-2 rounded-full bg-danger" /> Negative
            </span>
          </div>
        </div>

        <div className={`grid ${columnGridClass} gap-4`}>
          {products.map((p) => {
            const aiData = intelligence?.perProductAnalysis?.[p._id];
            const pos = aiData?.sentimentBreakdown?.positive ?? 0;
            const neu = aiData?.sentimentBreakdown?.neutral ?? 0;
            const neg = aiData?.sentimentBreakdown?.negative ?? 0;
            const realReviewCount = (reviewsByProduct[p._id] || []).length;
            const analyzedCount = aiData?.analyzedReviewsCount ?? realReviewCount;
            const hasData = pos + neu + neg > 0;

            // SVG Donut math (r=20 -> circumference = 2 * pi * 20 ≈ 125.66)
            const C = 125.66;
            const posLen = (pos / 100) * C;
            const neuLen = (neu / 100) * C;
            const negLen = (neg / 100) * C;

            return (
              <div key={p._id} className="p-5 rounded-card bg-surface border border-border space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-semibold text-text-primary truncate max-w-[180px]">
                      {p.name}
                    </h4>
                    <span className="text-2xs text-text-muted">
                      {analyzedCount > 0
                        ? `Based on ${analyzedCount} community ${analyzedCount === 1 ? "review" : "reviews"}`
                        : "Insufficient review data (0 reviews)"}
                    </span>
                  </div>

                  {/* Mini SVG Sentiment Ring */}
                  {hasData && (
                    <div className="relative h-12 w-12 flex-shrink-0 flex items-center justify-center">
                      <svg className="h-12 w-12 -rotate-90" viewBox="0 0 48 48">
                        <circle
                          cx="24"
                          cy="24"
                          r="20"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="5"
                          className="text-surface-raised"
                        />
                        <circle
                          cx="24"
                          cy="24"
                          r="20"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="5"
                          strokeDasharray={`${posLen} ${C}`}
                          className="text-success"
                        />
                        <circle
                          cx="24"
                          cy="24"
                          r="20"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="5"
                          strokeDasharray={`${neuLen} ${C}`}
                          strokeDashoffset={-posLen}
                          className="text-zinc-500"
                        />
                        <circle
                          cx="24"
                          cy="24"
                          r="20"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="5"
                          strokeDasharray={`${negLen} ${C}`}
                          strokeDashoffset={-(posLen + neuLen)}
                          className="text-danger"
                        />
                      </svg>
                      <span className="absolute text-2xs font-bold text-text-primary">
                        {pos}%
                      </span>
                    </div>
                  )}
                </div>

                {/* Multi-segmented horizontal sentiment bar */}
                <div className="h-2.5 w-full rounded-full bg-surface-raised overflow-hidden flex shadow-inner">
                  <div
                    style={{ width: `${pos}%` }}
                    className="h-full bg-success transition-all duration-500"
                    title={`Positive: ${pos}%`}
                  />
                  <div
                    style={{ width: `${neu}%` }}
                    className="h-full bg-zinc-500 transition-all duration-500"
                    title={`Neutral: ${neu}%`}
                  />
                  <div
                    style={{ width: `${neg}%` }}
                    className="h-full bg-danger transition-all duration-500"
                    title={`Negative: ${neg}%`}
                  />
                </div>

                <div className="flex items-center justify-between text-2xs text-text-muted pt-1">
                  <span>👍 {pos}% Positive</span>
                  <span>😐 {neu}% Neutral</span>
                  <span>👎 {neg}% Negative</span>
                </div>

                {aiData?.overallVerdict && (
                  <p className="text-xs text-text-secondary leading-relaxed pt-2 border-t border-border line-clamp-3">
                    {aiData.overallVerdict}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: WHAT CUSTOMERS LOVE (PROS & PRAISE)
          ========================================================================= */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-success" />
          <h3 className="text-lg sm:text-xl font-bold text-text-primary">
            What Customers Love
          </h3>
        </div>
        <div className={`grid ${columnGridClass} gap-4`}>
          {products.map((p) => {
            const aiData = intelligence?.perProductAnalysis?.[p._id];
            const loves = aiData?.whatCustomersLove || p.aiSummary?.pros || [];

            return (
              <div
                key={p._id}
                className="p-5 rounded-card bg-surface border border-success/30 space-y-3"
              >
                <div className="flex items-center gap-2 pb-2 border-b border-border">
                  <span className="h-2 w-2 rounded-full bg-success" />
                  <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider truncate">
                    {p.name}
                  </h4>
                </div>
                {loves.length > 0 ? (
                  <ul className="space-y-2">
                    {loves.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-text-secondary">
                        <CheckCircle className="h-3.5 w-3.5 text-success flex-shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-text-muted">
                    Insufficient review data for detailed praises.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================================================
          SECTION 6: WHAT CUSTOMERS DISLIKE (COMPLAINTS & CRITIQUES)
          ========================================================================= */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <XCircle className="h-5 w-5 text-danger" />
          <h3 className="text-lg sm:text-xl font-bold text-text-primary">
            What Customers Dislike
          </h3>
        </div>
        <div className={`grid ${columnGridClass} gap-4`}>
          {products.map((p) => {
            const aiData = intelligence?.perProductAnalysis?.[p._id];
            const dislikes = aiData?.whatCustomersDislike || p.aiSummary?.cons || [];

            return (
              <div
                key={p._id}
                className="p-5 rounded-card bg-surface border border-danger/30 space-y-3"
              >
                <div className="flex items-center gap-2 pb-2 border-b border-border">
                  <span className="h-2 w-2 rounded-full bg-danger" />
                  <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider truncate">
                    {p.name}
                  </h4>
                </div>
                {dislikes.length > 0 ? (
                  <ul className="space-y-2">
                    {dislikes.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-text-secondary">
                        <XCircle className="h-3.5 w-3.5 text-danger flex-shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-text-muted">
                    No recurring complaints reported in community reviews.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================================================
          SECTION 7: AI-GENERATED PROS & CONS COMPARISON
          ========================================================================= */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-primary" />
          <h3 className="text-lg sm:text-xl font-bold text-text-primary">
            AI-Synthesized Pros & Cons
          </h3>
        </div>
        <div className={`grid ${columnGridClass} gap-4`}>
          {products.map((p) => {
            const aiData = intelligence?.perProductAnalysis?.[p._id];
            const pros = aiData?.aiPros || p.aiSummary?.pros || [];
            const cons = aiData?.aiCons || p.aiSummary?.cons || [];

            return (
              <div
                key={p._id}
                className="p-5 rounded-card bg-surface border border-border space-y-4"
              >
                <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider truncate">
                  {p.name}
                </h4>

                {/* Pros */}
                <div className="space-y-2">
                  <span className="text-2xs font-bold text-success uppercase tracking-wider flex items-center gap-1">
                    <CheckCircle className="h-3 w-3" /> Strengths
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {pros.map((pro, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-pill bg-success/10 border border-success/20 text-text-secondary text-xs"
                      >
                        {pro}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Cons */}
                <div className="space-y-2 pt-2 border-t border-border">
                  <span className="text-2xs font-bold text-danger uppercase tracking-wider flex items-center gap-1">
                    <XCircle className="h-3 w-3" /> Weaknesses
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {cons.map((con, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-pill bg-danger/10 border border-danger/20 text-text-secondary text-xs"
                      >
                        {con}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: BEST CUSTOMER REVIEWS (AUTHENTIC REVIEWS WITH SORTING)
          ========================================================================= */}
      <section className="space-y-4" id="customer-reviews">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-primary" />
          <h3 className="text-lg sm:text-xl font-bold text-text-primary">
            Customer Reviews Comparison
          </h3>
        </div>
        <p className="text-xs sm:text-sm text-text-muted">
          Read verified opinions and real user experiences submitted by Worthly members.
        </p>

        <div className={`grid ${columnGridClass} gap-6`}>
          {products.map((p) => {
            const list = sortedReviewsMap[p._id] || [];
            const currentSort = reviewSorts[p._id] || "helpful";

            return (
              <div
                key={p._id}
                className="p-5 rounded-card bg-surface border border-border flex flex-col space-y-4"
              >
                {/* Product mini header + Sort dropdown */}
                <div className="flex flex-col gap-2 pb-3 border-b border-border">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-text-primary line-clamp-1">
                      {p.name}
                    </h4>
                    <span className="text-2xs px-2 py-0.5 rounded-pill bg-surface-raised border border-border text-text-muted">
                      {list.length} {list.length === 1 ? "review" : "reviews"}
                    </span>
                  </div>

                  {/* Sort toolbar */}
                  <div className="flex items-center justify-between text-2xs pt-1">
                    <span className="text-text-muted flex items-center gap-1">
                      <ArrowUpDown className="h-3 w-3" /> Sort by:
                    </span>
                    <select
                      value={currentSort}
                      aria-label={`Sort reviews for ${p.name}`}
                      onChange={(e) =>
                        handleSortChange(
                          p._id,
                          e.target.value as "helpful" | "rating_desc" | "rating_asc" | "recent"
                        )
                      }
                      className="bg-surface-raised border border-border rounded-input px-2 py-1 text-2xs text-text-primary focus:outline-none focus:border-primary"
                    >
                      <option value="helpful">Most Helpful</option>
                      <option value="rating_desc">Highest Rated</option>
                      <option value="rating_asc">Lowest Rated</option>
                      <option value="recent">Most Recent</option>
                    </select>
                  </div>
                </div>

                {/* Review cards list */}
                {list.length > 0 ? (
                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                    {list.map((rev) => (
                      <div
                        key={rev._id}
                        className="p-3.5 rounded-card bg-surface-raised border border-border space-y-2 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Avatar
                              src={rev.user?.image}
                              fallback={rev.user?.name || "User"}
                              size="sm"
                            />
                            <div>
                              <span className="font-semibold text-text-primary block line-clamp-1">
                                {rev.user?.name || "Verified Reviewer"}
                              </span>
                              <div className="flex items-center gap-1.5 text-2xs text-text-muted">
                                <span>{formatDate(rev.createdAt)}</span>
                                {rev.isVerifiedPurchase && (
                                  <span className="inline-flex items-center gap-0.5 text-success font-medium">
                                    <CheckCircle className="h-2.5 w-2.5" />
                                    Verified
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <StarRating rating={rev.rating} size="sm" />
                        </div>

                        <h5 className="font-semibold text-text-primary line-clamp-1">
                          &ldquo;{rev.title}&rdquo;
                        </h5>
                        <p className="text-text-secondary leading-relaxed line-clamp-4">
                          {rev.body}
                        </p>

                        {/* Pros / Cons pills if present */}
                        {rev.pros?.length > 0 && (
                          <div className="text-2xs text-text-muted flex flex-wrap items-baseline gap-1">
                            <span className="text-success font-semibold">PROS:</span>
                            <span>{rev.pros.join(" • ")}</span>
                          </div>
                        )}

                        <div className="pt-2 border-t border-border flex items-center justify-between text-2xs text-text-muted">
                          <span className="flex items-center gap-1">
                            <ThumbsUp className="h-3 w-3" />
                            {rev.helpfulVotes || 0} helpful votes
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center space-y-2">
                    <p className="text-xs text-text-muted">
                      No customer reviews yet for this product.
                    </p>
                    <Link href={`/products/${p.slug}#reviews`}>
                      <span className="text-xs text-primary hover:underline font-medium">
                        Write the first review →
                      </span>
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
