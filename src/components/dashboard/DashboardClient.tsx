"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  LayoutDashboard,
  MessageSquare,
  Package,
  Layers,
  Scale,
  Sparkles,
  Users,
  Star,
  ThumbsUp,
  Search,
  RefreshCw,
  CheckCircle,
  ExternalLink,
  TrendingUp,
} from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import StarRating from "@/components/ui/StarRating";
import Button from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { formatDate, formatPrice } from "@/lib/utils/format";

interface DashboardReview {
  _id: string;
  rating: number;
  title: string;
  body: string;
  helpfulVotes: number;
  isVerifiedPurchase: boolean;
  sentiment: string;
  status: string;
  createdAt: string;
  user: { name: string; image: string | null };
  product: { name: string; slug: string; thumbnail: string };
}

interface DashboardProduct {
  _id: string;
  name: string;
  slug: string;
  thumbnail: string;
  rating: number;
  totalReviews: number;
  price: number | null;
  currency: string;
}

interface DashboardCategory {
  name: string;
  slug: string;
  icon: string;
  count: number;
}

interface DashboardData {
  stats: {
    totalProducts: number;
    totalUsers: number;
    totalReviews: number;
    avgRating: number;
    ratingDist: Record<number, number>;
    sentimentDist: { positive: number; neutral: number; negative: number };
  };
  topCategories: DashboardCategory[];
  topProducts: DashboardProduct[];
  recentReviews: DashboardReview[];
}

export default function DashboardClient({
  embeddedInAdmin = false,
}: {
  embeddedInAdmin?: boolean;
}) {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "reviews" | "products">("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/dashboard", { signal: controller.signal, cache: "no-store" })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to load dashboard");
        }
        if (!controller.signal.aborted) {
          setData(json);
          if (json.recentReviews?.length > 0) {
            setSelectedReviewId((prev) => prev || json.recentReviews[0]._id);
          }
          setError(null);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "Failed to load dashboard");
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [refreshKey]);

  const filteredReviews = useMemo(() => {
    if (!data?.recentReviews) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return data.recentReviews;
    return data.recentReviews.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.body.toLowerCase().includes(q) ||
        r.user.name.toLowerCase().includes(q) ||
        r.product.name.toLowerCase().includes(q)
    );
  }, [data, searchQuery]);

  const selectedReview = useMemo(() => {
    if (!filteredReviews.length) return null;
    return (
      filteredReviews.find((r) => r._id === selectedReviewId) || filteredReviews[0]
    );
  }, [filteredReviews, selectedReviewId]);

  const totalDistCount = useMemo(() => {
    if (!data?.stats?.ratingDist) return 0;
    return Object.values(data.stats.ratingDist).reduce((a, b) => a + b, 0);
  }, [data]);

  const sentimentTotal = useMemo(() => {
    if (!data?.stats?.sentimentDist) return 0;
    const { positive, neutral, negative } = data.stats.sentimentDist;
    return positive + neutral + negative;
  }, [data]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
          <div className="lg:col-span-2 h-96 rounded-card bg-white border border-border" />
          <div className="lg:col-span-10 space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-28 rounded-card bg-white border border-border" />
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-64 rounded-card bg-white border border-border" />
              <div className="h-64 rounded-card bg-white border border-border" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-lg mx-auto my-16 p-8 rounded-card bg-white border border-danger/30 text-center shadow-card">
        <p className="text-base font-semibold text-text-primary mb-2">
          Unable to load Worthly Dashboard
        </p>
        <p className="text-xs text-text-muted mb-4">{error}</p>
        <Button onClick={() => setRefreshKey((k) => k + 1)} size="sm">
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </Button>
      </div>
    );
  }

  const { stats, topProducts, topCategories } = data;
  const posPct =
    sentimentTotal > 0 ? Math.round((stats.sentimentDist.positive / sentimentTotal) * 100) : 0;
  const neuPct =
    sentimentTotal > 0 ? Math.round((stats.sentimentDist.neutral / sentimentTotal) * 100) : 0;
  const negPct = sentimentTotal > 0 ? Math.max(0, 100 - posPct - neuPct) : 0;

  // Donut SVG math (r = 38 => C = 238.76)
  const C = 238.76;
  const posArc = (posPct / 100) * C;
  const neuArc = (neuPct / 100) * C;
  const negArc = (negPct / 100) * C;

  return (
    <div className={embeddedInAdmin ? "space-y-6" : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"}>
      <div className={embeddedInAdmin ? "space-y-6" : "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"}>
        {/* ================================================================
            LEFT SIDEBAR (ReviewHub / Sentimo Inspired)
            ================================================================ */}
        {!embeddedInAdmin && (
        <aside className="lg:col-span-3 xl:col-span-2 bg-white border border-border rounded-card p-4 shadow-card lg:sticky lg:top-24 space-y-6">
          <div>
            <p className="text-2xs font-bold uppercase tracking-wider text-text-muted px-3 mb-2">
              Analytics Hub
            </p>
            <nav className="space-y-1">
              {[
                { id: "overview" as const, label: "Dashboard", icon: LayoutDashboard },
                { id: "reviews" as const, label: "Reviews", icon: MessageSquare },
                { id: "products" as const, label: "Top Products", icon: Package },
              ].map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-input text-xs font-medium transition-all ${
                      active
                        ? "bg-primary/10 text-primary font-semibold border border-primary/20"
                        : "text-text-secondary hover:bg-surface-raised hover:text-text-primary"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="text-2xs font-bold uppercase tracking-wider text-text-muted px-3 mb-2">
              Quick Tools
            </p>
            <div className="space-y-1">
              <Link
                href="/compare"
                className="flex items-center gap-2.5 px-3 py-2 rounded-input text-xs font-medium text-text-secondary hover:bg-surface-raised hover:text-primary transition-colors"
              >
                <Scale className="h-4 w-4" />
                <span>Compare AI</span>
              </Link>
              <Link
                href="/search"
                className="flex items-center gap-2.5 px-3 py-2 rounded-input text-xs font-medium text-text-secondary hover:bg-surface-raised hover:text-primary transition-colors"
              >
                <Sparkles className="h-4 w-4" />
                <span>AI Search</span>
              </Link>
              <Link
                href="/categories"
                className="flex items-center gap-2.5 px-3 py-2 rounded-input text-xs font-medium text-text-secondary hover:bg-surface-raised hover:text-primary transition-colors"
              >
                <Layers className="h-4 w-4" />
                <span>Categories</span>
              </Link>
            </div>
          </div>
        </aside>
        )}

        {/* ================================================================
            MAIN CONTENT AREA
            ================================================================ */}
        <div className={embeddedInAdmin ? "space-y-6" : "lg:col-span-9 xl:col-span-10 space-y-6"}>
          {/* Embedded Admin Tab Switcher */}
          {embeddedInAdmin && (
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: "overview" as const, label: "Overview & Charts", icon: LayoutDashboard },
                { id: "reviews" as const, label: "Reviews Explorer", icon: MessageSquare },
                { id: "products" as const, label: "Top Products", icon: Package },
              ].map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-input text-xs font-medium transition-all ${
                      active
                        ? "bg-primary text-white shadow-sm"
                        : "bg-white border border-border text-text-secondary hover:bg-surface-raised hover:text-text-primary"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}
          {/* Top Greeting & Search Header */}
          <div className="bg-white border border-border rounded-card p-5 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
                {user ? `Welcome back, ${user.name}!` : "Worthly Intelligence Dashboard"}
              </h1>
              <p className="text-xs text-text-muted mt-0.5">
                Real-time community reviews, sentiment distribution, and product analytics from MongoDB
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search reviews, products..."
                  className="h-9 pl-8 pr-3 w-52 sm:w-64 rounded-input bg-surface-raised border border-border text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary"
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRefreshKey((k) => k + 1)}
                title="Refresh metrics"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Refresh</span>
              </Button>
            </div>
          </div>

          {/* ==============================================================
              KPI CARDS ROW (4 Metric Cards)
              ============================================================== */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-border rounded-card p-5 shadow-card hover:shadow-card-hover transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-text-muted">Total Products</span>
                <div className="h-8 w-8 rounded-input bg-primary/10 text-primary flex items-center justify-center">
                  <Package className="h-4 w-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-text-primary">
                {stats.totalProducts}
              </div>
              <p className="text-2xs text-success font-medium mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" /> Active in catalog
              </p>
            </div>

            <div className="bg-white border border-border rounded-card p-5 shadow-card hover:shadow-card-hover transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-text-muted">Total Reviews</span>
                <div className="h-8 w-8 rounded-input bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <MessageSquare className="h-4 w-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-text-primary">
                {stats.totalReviews}
              </div>
              <p className="text-2xs text-text-muted mt-1">Verified community entries</p>
            </div>

            <div className="bg-white border border-border rounded-card p-5 shadow-card hover:shadow-card-hover transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-text-muted">Community Users</span>
                <div className="h-8 w-8 rounded-input bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Users className="h-4 w-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-text-primary">
                {stats.totalUsers}
              </div>
              <p className="text-2xs text-text-muted mt-1">Registered members</p>
            </div>

            <div className="bg-white border border-border rounded-card p-5 shadow-card hover:shadow-card-hover transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-text-muted">Avg Rating</span>
                <div className="h-8 w-8 rounded-input bg-amber-50 text-amber-500 flex items-center justify-center">
                  <Star className="h-4 w-4 fill-amber-500" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-text-primary">
                {stats.avgRating.toFixed(1)}
              </div>
              <p className="text-2xs text-text-muted mt-1">Out of 5.0 stars</p>
            </div>
          </div>

          {/* ==============================================================
              OVERVIEW TAB: CHARTS ROW (Rating Bars + Sentiment Donut)
              ============================================================== */}
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Rating Distribution Bars (Picture 4 Style) */}
              <div className="lg:col-span-7 bg-white border border-border rounded-card p-6 shadow-card flex flex-col justify-between">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-sm font-bold text-text-primary">
                      Rating Distribution
                    </h2>
                    <p className="text-2xs text-text-muted">
                      Breakdown across all submitted community reviews
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-pill bg-primary/10 text-primary text-xs font-bold">
                    {stats.avgRating.toFixed(1)} ★ Avg
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                  <div className="sm:col-span-4 text-center p-4 rounded-card bg-surface-raised border border-border">
                    <div className="text-4xl font-extrabold text-text-primary mb-1">
                      {stats.avgRating.toFixed(1)}
                    </div>
                    <div className="flex justify-center mb-1">
                      <StarRating rating={stats.avgRating} size="sm" />
                    </div>
                    <p className="text-2xs text-text-muted">
                      {totalDistCount} reviews analyzed
                    </p>
                  </div>

                  <div className="sm:col-span-8 space-y-2.5">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = stats.ratingDist[star] || 0;
                      const pct =
                        totalDistCount > 0 ? Math.round((count / totalDistCount) * 100) : 0;
                      return (
                        <div key={star} className="flex items-center gap-3 text-xs">
                          <span className="w-10 text-text-secondary font-medium">
                            {star} Star
                          </span>
                          <div className="flex-1 h-2.5 rounded-full bg-surface-raised overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="w-12 text-right text-text-muted text-2xs font-medium">
                            {pct}% ({count})
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Sentiment Donut + Top Categories (Picture 5 Style) */}
              <div className="lg:col-span-5 bg-white border border-border rounded-card p-6 shadow-card flex flex-col justify-between">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-sm font-bold text-text-primary">
                      Review Sentiment Mix
                    </h2>
                    <p className="text-2xs text-text-muted">
                      Positive vs Neutral vs Negative feedback
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-around gap-4 py-2">
                  <div className="relative h-28 w-28 flex items-center justify-center flex-shrink-0">
                    <svg className="h-28 w-28 -rotate-90" viewBox="0 0 96 96">
                      <circle
                        cx="48"
                        cy="48"
                        r="38"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="10"
                        className="text-surface-raised"
                      />
                      <circle
                        cx="48"
                        cy="48"
                        r="38"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="10"
                        strokeDasharray={`${posArc} ${C}`}
                        className="text-success"
                      />
                      <circle
                        cx="48"
                        cy="48"
                        r="38"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="10"
                        strokeDasharray={`${neuArc} ${C}`}
                        strokeDashoffset={-posArc}
                        className="text-amber-400"
                      />
                      <circle
                        cx="48"
                        cy="48"
                        r="38"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="10"
                        strokeDasharray={`${negArc} ${C}`}
                        strokeDashoffset={-(posArc + neuArc)}
                        className="text-danger"
                      />
                    </svg>
                    <div className="absolute text-center">
                      <span className="text-lg font-extrabold text-text-primary block leading-none">
                        {posPct}%
                      </span>
                      <span className="text-2xs text-text-muted">Positive</span>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs flex-1 max-w-[160px]">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-text-secondary">
                        <span className="h-2.5 w-2.5 rounded-full bg-success" />
                        Positive
                      </span>
                      <span className="font-bold text-text-primary">{posPct}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-text-secondary">
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                        Neutral
                      </span>
                      <span className="font-bold text-text-primary">{neuPct}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-text-secondary">
                        <span className="h-2.5 w-2.5 rounded-full bg-danger" />
                        Negative
                      </span>
                      <span className="font-bold text-text-primary">{negPct}%</span>
                    </div>
                  </div>
                </div>

                {/* Top Categories Mini Pills */}
                <div className="pt-4 mt-2 border-t border-border flex flex-wrap gap-1.5">
                  {topCategories.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/categories/${c.slug}`}
                      className="px-2.5 py-1 rounded-pill bg-surface-raised border border-border text-2xs text-text-secondary hover:border-primary hover:text-primary transition-colors"
                    >
                      {c.icon} {c.name} ({c.count})
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==============================================================
              REVIEWS TABLE + RIGHT INSPECTOR PANEL (Picture 4: ReviewHub)
              ============================================================== */}
          {(activeTab === "overview" || activeTab === "reviews") && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left 7 Cols: Clickable Reviews Table */}
              <div className="lg:col-span-7 bg-white border border-border rounded-card shadow-card overflow-hidden">
                <div className="p-4 border-b border-border flex items-center justify-between">
                  <h2 className="text-sm font-bold text-text-primary">
                    Recent Community Reviews
                  </h2>
                  <span className="text-2xs text-text-muted">
                    Click any row to inspect
                  </span>
                </div>

                {filteredReviews.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-border bg-surface-raised/60 text-2xs uppercase text-text-muted font-semibold">
                          <th className="py-3 px-4">Customer</th>
                          <th className="py-3 px-4">Review</th>
                          <th className="py-3 px-4 text-right">Rating</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border text-xs">
                        {filteredReviews.map((rev) => {
                          const isSelected = selectedReview?._id === rev._id;
                          return (
                            <tr
                              key={rev._id}
                              onClick={() => setSelectedReviewId(rev._id)}
                              className={`cursor-pointer transition-colors ${
                                isSelected
                                  ? "bg-primary/5 border-l-4 border-l-primary"
                                  : "hover:bg-surface-raised/50"
                              }`}
                            >
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <div className="flex items-center gap-2.5">
                                  <Avatar
                                    src={rev.user.image}
                                    fallback={rev.user.name}
                                    size="sm"
                                  />
                                  <div>
                                    <div className="font-semibold text-text-primary">
                                      {rev.user.name}
                                    </div>
                                    <div className="text-2xs text-text-muted">
                                      {formatDate(rev.createdAt)}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3.5 px-4 max-w-[240px]">
                                <div className="font-medium text-text-primary line-clamp-1">
                                  {rev.title}
                                </div>
                                <div className="text-2xs text-text-muted line-clamp-1">
                                  {rev.product.name}
                                </div>
                              </td>
                              <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-pill bg-primary/10 text-primary font-bold text-2xs">
                                  <Star className="h-3 w-3 fill-primary" />
                                  {rev.rating.toFixed(1)}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-8 text-center text-xs text-text-muted">
                    No reviews match your search.
                  </div>
                )}
              </div>

              {/* Right 5 Cols: Selected Review Inspector Panel */}
              <div className="lg:col-span-5 bg-white border border-border rounded-card p-6 shadow-card lg:sticky lg:top-24">
                {selectedReview ? (
                  <div className="space-y-5">
                    <div className="flex flex-col items-center text-center pb-4 border-b border-border">
                      <Avatar
                        src={selectedReview.user.image}
                        fallback={selectedReview.user.name}
                        size="lg"
                        className="mb-2"
                      />
                      <h3 className="text-base font-bold text-text-primary">
                        {selectedReview.user.name}
                      </h3>
                      <div className="flex items-center gap-2 text-2xs text-text-muted mt-0.5">
                        <span>{formatDate(selectedReview.createdAt)}</span>
                        {selectedReview.isVerifiedPurchase && (
                          <span className="inline-flex items-center gap-1 text-success font-medium">
                            <CheckCircle className="h-3 w-3" /> Verified Buyer
                          </span>
                        )}
                      </div>
                      <div className="mt-2">
                        <StarRating rating={selectedReview.rating} size="md" />
                      </div>
                    </div>

                    <div className="p-4 rounded-card bg-surface-raised border border-border space-y-2">
                      <div className="text-2xs font-semibold uppercase text-primary">
                        {selectedReview.product.name}
                      </div>
                      <h4 className="text-sm font-bold text-text-primary">
                        &ldquo;{selectedReview.title}&rdquo;
                      </h4>
                      <p className="text-xs text-text-secondary leading-relaxed">
                        {selectedReview.body}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-card bg-surface-raised border border-border text-center">
                        <div className="text-lg font-extrabold text-primary">
                          {selectedReview.rating.toFixed(1)}
                        </div>
                        <div className="text-2xs text-text-muted">Rating Score</div>
                      </div>
                      <div className="p-3 rounded-card bg-surface-raised border border-border text-center">
                        <div className="text-lg font-extrabold text-text-primary flex items-center justify-center gap-1">
                          <ThumbsUp className="h-4 w-4 text-primary" />
                          {selectedReview.helpfulVotes}
                        </div>
                        <div className="text-2xs text-text-muted">Helpful Votes</div>
                      </div>
                    </div>

                    {selectedReview.product.slug && (
                      <Link
                        href={`/products/${selectedReview.product.slug}#reviews`}
                        className="block"
                      >
                        <Button variant="primary" size="md" fullWidth>
                          <span>View Product Page</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="py-12 text-center text-xs text-text-muted">
                    Select a review from the table to inspect its full details.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==============================================================
              TOP PRODUCTS TABLE (Shown in Overview & Top Products tab)
              ============================================================== */}
          {(activeTab === "overview" || activeTab === "products") && (
            <div className="bg-white border border-border rounded-card shadow-card overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h2 className="text-sm font-bold text-text-primary">
                  Top Rated Products in Catalog
                </h2>
                <Link
                  href="/products"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Explore all →
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border bg-surface-raised/60 text-2xs uppercase text-text-muted font-semibold">
                      <th className="py-3 px-4">#</th>
                      <th className="py-3 px-4">Product</th>
                      <th className="py-3 px-4">Price</th>
                      <th className="py-3 px-4">Reviews</th>
                      <th className="py-3 px-4 text-right">Avg Rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-xs">
                    {topProducts.map((p, idx) => (
                      <tr key={p._id} className="hover:bg-surface-raised/50 transition-colors">
                        <td className="py-3 px-4 font-bold text-text-muted">{idx + 1}</td>
                        <td className="py-3 px-4">
                          <Link
                            href={`/products/${p.slug}`}
                            className="flex items-center gap-3 group"
                          >
                            {p.thumbnail && (
                              <div className="relative h-9 w-9 rounded bg-surface-raised border border-border overflow-hidden flex-shrink-0">
                                <Image
                                  src={p.thumbnail}
                                  alt={p.name}
                                  fill
                                  className="object-contain p-1"
                                />
                              </div>
                            )}
                            <span className="font-semibold text-text-primary group-hover:text-primary transition-colors line-clamp-1">
                              {p.name}
                            </span>
                          </Link>
                        </td>
                        <td className="py-3 px-4 text-text-secondary font-medium">
                          {p.price !== null ? formatPrice(p.price, p.currency) : "—"}
                        </td>
                        <td className="py-3 px-4 text-text-muted">
                          {p.totalReviews.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-pill bg-primary/10 text-primary font-bold">
                            <Star className="h-3 w-3 fill-primary" />
                            {p.rating.toFixed(1)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
