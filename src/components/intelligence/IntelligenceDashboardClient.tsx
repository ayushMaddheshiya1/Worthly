"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  BarChart3,
  TrendingDown,
  Activity,
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  Search,
  ShoppingBag,
  Users,
  Brain,
  Settings,
  Tag,
  Trophy,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Clock,
  Package,
  RefreshCw,
  Sparkles,
  ExternalLink,
  AlertCircle,
  X,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type {
  IntelligenceOverview,
  PriceHistoryResponse,
  ChangeLogResponse,
  CompetitorProfile,
  CompetitiveAdvantage,
  PriceGapCard,
} from "@/types/intelligence";
import type { MarketInsightResult } from "@/lib/ai/gemini";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
type View = "overview" | "change-log" | "competitive-advantage";

interface ProductOption {
  _id: string;
  name: string;
  slug: string;
  brand: string;
  thumbnail: string;
  price: number | null;
  currency: string;
  rating: number;
  totalReviews: number;
}

/* ------------------------------------------------------------------ */
/*  Sidebar Nav Items                                                  */
/* ------------------------------------------------------------------ */
interface NavSection {
  title: string;
  items: {
    label: string;
    icon: React.ReactNode;
    view: View;
  }[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: "Intelligence",
    items: [
      {
        label: "Market Overview",
        icon: <LayoutDashboard className="h-4 w-4" />,
        view: "overview",
      },
      {
        label: "Price Gap Analysis",
        icon: <BarChart3 className="h-4 w-4" />,
        view: "overview",
      },
      {
        label: "Change Log",
        icon: <Clock className="h-4 w-4" />,
        view: "change-log",
      },
    ],
  },
  {
    title: "Analysis",
    items: [
      {
        label: "Competitive Advantage",
        icon: <Trophy className="h-4 w-4" />,
        view: "competitive-advantage",
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
const CHART_COLORS = [
  "#7C3AED", // purple (you)
  "#3B82F6", // blue
  "#EF4444", // red
  "#F59E0B", // amber
  "#10B981", // green
];

function getIconComponent(iconName: string) {
  const icons: Record<string, React.ReactNode> = {
    Tag: <Tag className="h-5 w-5" />,
    TrendingDown: <TrendingDown className="h-5 w-5" />,
    BarChart3: <BarChart3 className="h-5 w-5" />,
    Trophy: <Trophy className="h-5 w-5" />,
    Activity: <Activity className="h-5 w-5" />,
  };
  return icons[iconName] || <BarChart3 className="h-5 w-5" />;
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */
export default function IntelligenceDashboardClient() {
  const [activeView, setActiveView] = useState<View>("overview");
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [overview, setOverview] = useState<IntelligenceOverview | null>(null);
  const [priceHistory, setPriceHistory] = useState<PriceHistoryResponse | null>(null);
  const [changeLog, setChangeLog] = useState<ChangeLogResponse | null>(null);
  const [competitors, setCompetitors] = useState<CompetitorProfile[]>([]);
  const [competitiveAdvantage, setCompetitiveAdvantage] = useState<CompetitiveAdvantage | null>(null);
  const [aiInsight, setAiInsight] = useState<MarketInsightResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [productPickerOpen, setProductPickerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [period, setPeriod] = useState(14);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    Intelligence: true,
    Analysis: true,
  });
  const pickerRef = useRef<HTMLDivElement>(null);
  const idCounterRef = useRef(0);

  // Close picker on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setProductPickerOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Load products list
  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch("/api/intelligence/products");
        if (!res.ok) throw new Error("Failed to load products");
        const data: ProductOption[] = await res.json();
        setProducts(data);
        if (data.length > 0 && !selectedProductId) {
          Promise.resolve().then(() => setSelectedProductId(data[0]._id));
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to load products";
        Promise.resolve().then(() => setError(msg));
      }
    }
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch data when product or view changes
  const fetchData = useCallback(async () => {
    if (!selectedProductId) return;
    setLoading(true);
    setError(null);

    try {
      // Always fetch overview
      const overviewRes = await fetch(
        `/api/intelligence?productId=${selectedProductId}&view=overview`
      );
      if (!overviewRes.ok) throw new Error("Failed to load overview");
      const overviewData: IntelligenceOverview = await overviewRes.json();
      setOverview(overviewData);

      // Fetch price history
      const historyRes = await fetch(
        `/api/intelligence?productId=${selectedProductId}&view=price-history&days=${period}`
      );
      if (historyRes.ok) {
        setPriceHistory(await historyRes.json());
      }

      // Fetch competitors
      const compRes = await fetch(
        `/api/intelligence?productId=${selectedProductId}&view=competitors`
      );
      if (compRes.ok) {
        setCompetitors(await compRes.json());
      }

      // Fetch change log
      if (activeView === "change-log" || activeView === "overview") {
        const clRes = await fetch(
          `/api/intelligence?productId=${selectedProductId}&view=change-log`
        );
        if (clRes.ok) {
          setChangeLog(await clRes.json());
        }
      }

      // Fetch competitive advantage
      if (activeView === "competitive-advantage") {
        const caRes = await fetch(
          `/api/intelligence?productId=${selectedProductId}&view=competitive-advantage`
        );
        if (caRes.ok) {
          setCompetitiveAdvantage(await caRes.json());
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load data";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [selectedProductId, activeView, period]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // AI Insight handler
  const handleAiInsight = async () => {
    if (!selectedProductId || aiLoading) return;
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/market-insight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: selectedProductId }),
      });
      if (!res.ok) throw new Error("AI analysis failed");
      const data = await res.json();
      setAiInsight(data.insight);
    } catch {
      // Silently fail — user can retry
    } finally {
      setAiLoading(false);
    }
  };

  const selectedProduct = products.find((p) => p._id === selectedProductId);

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleSection = (title: string) => {
    setExpandedSections((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      {/* Mobile sidebar toggle */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed bottom-20 left-4 z-50 h-12 w-12 rounded-full bg-primary text-white shadow-lg flex items-center justify-center hover:bg-primary-dark transition-colors"
        aria-label="Toggle sidebar"
      >
        {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* ============================================================ */}
      {/*  LEFT SIDEBAR                                                 */}
      {/* ============================================================ */}
      <aside
        className={cn(
          "fixed lg:sticky top-16 left-0 z-40 h-[calc(100vh-4rem)] w-64 bg-white border-r border-border flex flex-col transition-transform duration-300",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <BarChart3 className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-text-primary">Market Intelligence</h2>
              <p className="text-2xs text-text-muted">Worthly Analytics</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-2 px-2">
          {/* Dashboard link */}
          <button
            onClick={() => { setActiveView("overview"); setSidebarOpen(false); }}
            className={cn(
              "w-full flex items-center gap-2.5 px-3 py-2 rounded-input text-sm font-medium transition-colors mb-1",
              activeView === "overview"
                ? "bg-primary text-white"
                : "text-text-secondary hover:text-text-primary hover:bg-surface-raised"
            )}
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </button>

          {NAV_SECTIONS.map((section) => (
            <div key={section.title} className="mt-3">
              <button
                onClick={() => toggleSection(section.title)}
                className="w-full flex items-center justify-between px-3 py-1.5 text-2xs font-semibold text-text-muted uppercase tracking-wider hover:text-text-primary transition-colors"
              >
                {section.title}
                {expandedSections[section.title] ? (
                  <ChevronDown className="h-3 w-3" />
                ) : (
                  <ChevronRight className="h-3 w-3" />
                )}
              </button>

              {expandedSections[section.title] && (
                <div className="mt-0.5 space-y-0.5">
                  {section.items.map((item) => (
                    <button
                      key={item.label}
                      onClick={() => { setActiveView(item.view); setSidebarOpen(false); }}
                      className={cn(
                        "w-full flex items-center gap-2.5 px-3 py-2 rounded-input text-sm transition-colors",
                        activeView === item.view && item.label.includes("Price Gap")
                          ? "bg-primary/10 text-primary font-medium"
                          : activeView === item.view && !item.label.includes("Price Gap")
                          ? "bg-primary/10 text-primary font-medium"
                          : "text-text-secondary hover:text-text-primary hover:bg-surface-raised"
                      )}
                    >
                      {item.icon}
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Additional static sections */}
          <div className="mt-3">
            <p className="px-3 py-1.5 text-2xs font-semibold text-text-muted uppercase tracking-wider">
              Competitors
            </p>
            <div className="space-y-0.5 mt-0.5">
              <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-input text-sm text-text-secondary hover:text-text-primary hover:bg-surface-raised transition-colors">
                <Users className="h-4 w-4" />
                All Competitors
              </button>
              <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-input text-sm text-text-secondary hover:text-text-primary hover:bg-surface-raised transition-colors">
                <ShoppingBag className="h-4 w-4" />
                Competitor Profiles
              </button>
            </div>
          </div>

          <div className="mt-3">
            <p className="px-3 py-1.5 text-2xs font-semibold text-text-muted uppercase tracking-wider">
              AI Insights
            </p>
            <div className="space-y-0.5 mt-0.5">
              <button
                onClick={handleAiInsight}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-input text-sm text-text-secondary hover:text-text-primary hover:bg-surface-raised transition-colors"
              >
                <Brain className="h-4 w-4" />
                AI Market Analysis
              </button>
            </div>
          </div>

          <div className="mt-3">
            <p className="px-3 py-1.5 text-2xs font-semibold text-text-muted uppercase tracking-wider">
              Account
            </p>
            <div className="space-y-0.5 mt-0.5">
              <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-input text-sm text-text-secondary hover:text-text-primary hover:bg-surface-raised transition-colors">
                <Settings className="h-4 w-4" />
                Settings
              </button>
            </div>
          </div>
        </nav>

        {/* Sidebar footer */}
        <div className="p-3 border-t border-border">
          <p className="text-2xs text-text-muted text-center">
            ⚡ Demo Data — Sample competitive pricing
          </p>
        </div>
      </aside>

      {/* Sidebar overlay (mobile) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ============================================================ */}
      {/*  MAIN CONTENT                                                 */}
      {/* ============================================================ */}
      <main className="flex-1 min-w-0 bg-background">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
          {/* Error banner */}
          {error && (
            <div className="mb-4 p-3 bg-danger/10 border border-danger/20 rounded-card flex items-center gap-2 text-sm text-danger">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {error}
              <button onClick={() => setError(null)} className="ml-auto">
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* ========================================================== */}
          {/*  PRODUCT INTELLIGENCE HEADER                                */}
          {/* ========================================================== */}
          <div className="bg-white rounded-card border border-border p-4 sm:p-6 mb-6 shadow-card">
            <div className="flex flex-col sm:flex-row items-start gap-4">
              {/* Product image */}
              {selectedProduct && (
                <div className="h-16 w-16 rounded-card bg-surface-raised flex items-center justify-center overflow-hidden flex-shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedProduct.thumbnail}
                    alt={selectedProduct.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              {/* Product info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="relative flex-1" ref={pickerRef}>
                    <button
                      onClick={() => setProductPickerOpen(!productPickerOpen)}
                      className="text-left"
                    >
                      <h1 className="text-lg font-bold text-text-primary truncate max-w-lg hover:text-primary transition-colors">
                        {selectedProduct?.name || "Select a product"}
                      </h1>
                    </button>

                    {/* Product picker dropdown */}
                    {productPickerOpen && (
                      <div className="absolute top-full left-0 mt-2 w-96 max-h-80 bg-white border border-border rounded-card shadow-xl z-50 overflow-hidden animate-fade-in">
                        <div className="p-3 border-b border-border">
                          <div className="flex items-center gap-2 h-9 px-3 rounded-input border border-border bg-surface-raised">
                            <Search className="h-4 w-4 text-text-muted" />
                            <input
                              type="text"
                              placeholder="Search products..."
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              className="flex-1 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted"
                            />
                          </div>
                        </div>
                        <div className="overflow-y-auto max-h-60">
                          {filteredProducts.map((p) => (
                            <button
                              key={p._id}
                              onClick={() => {
                                setSelectedProductId(p._id);
                                setProductPickerOpen(false);
                                setSearchQuery("");
                                setAiInsight(null);
                              }}
                              className={cn(
                                "w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-surface-raised transition-colors",
                                p._id === selectedProductId && "bg-primary/5"
                              )}
                            >
                              <div className="h-10 w-10 rounded-input bg-surface-raised overflow-hidden flex-shrink-0">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={p.thumbnail}
                                  alt={p.name}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-text-primary truncate">
                                  {p.name}
                                </p>
                                <p className="text-2xs text-text-muted">
                                  {p.brand} · {p.rating}★ · {p.totalReviews} reviews
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Product metadata pills */}
                    {selectedProduct && overview && (
                      <div className="flex flex-wrap items-center gap-2 mt-1.5">
                        <span className="inline-flex items-center gap-1 text-2xs text-text-muted bg-surface-raised px-2 py-0.5 rounded-pill">
                          <Package className="h-3 w-3" />
                          {overview.product.sku}
                        </span>
                        <span className="text-2xs text-text-muted bg-surface-raised px-2 py-0.5 rounded-pill">
                          {overview.product.brand}
                        </span>
                        <span className="text-2xs text-text-muted bg-surface-raised px-2 py-0.5 rounded-pill">
                          {overview.product.category}
                        </span>
                        <span className="inline-flex items-center gap-1 text-2xs text-text-muted bg-surface-raised px-2 py-0.5 rounded-pill">
                          <ShoppingBag className="h-3 w-3" />
                          {overview.retailerCount} Sites
                        </span>
                        <span className="inline-flex items-center gap-1 text-2xs text-text-muted bg-surface-raised px-2 py-0.5 rounded-pill">
                          <Users className="h-3 w-3" />
                          {overview.competitorCount} Competitors
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={fetchData}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-primary text-white rounded-input hover:bg-primary-dark transition-colors flex-shrink-0"
                  >
                    <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
                    Refresh
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary mx-auto mb-3" />
                <p className="text-sm text-text-muted">Loading market intelligence...</p>
              </div>
            </div>
          )}

          {/* ========================================================== */}
          {/*  OVERVIEW VIEW                                               */}
          {/* ========================================================== */}
          {!loading && activeView === "overview" && overview && (
            <>
              {/* Price Gap Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
                {overview.priceGapCards.map((card: PriceGapCard, idx: number) => {
                  idCounterRef.current += 1;
                  return (
                    <div
                      key={`card-${idCounterRef.current}`}
                      className="bg-white rounded-card border border-border p-4 shadow-card hover:shadow-card-hover transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <p className="text-2xs font-semibold text-text-muted uppercase tracking-wide">
                          {card.label}
                        </p>
                        <div className="h-8 w-8 rounded-input bg-primary/10 flex items-center justify-center text-primary">
                          {getIconComponent(card.icon)}
                        </div>
                      </div>
                      <p className="text-xl font-bold text-text-primary">{card.value}</p>
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-2xs text-text-muted truncate">{card.subLabel}</p>
                        {card.badge !== "—" && (
                          <span
                            className={cn(
                              "text-2xs font-semibold px-1.5 py-0.5 rounded-pill",
                              card.badgeType === "positive" && "bg-success/10 text-success",
                              card.badgeType === "negative" && "bg-danger/10 text-danger",
                              card.badgeType === "neutral" && "bg-surface-raised text-text-muted"
                            )}
                          >
                            {card.badge}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Tabs */}
              <div className="flex items-center gap-1 mb-4 border-b border-border">
                {["overview", "change-log", "competitive-advantage"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveView(tab as View)}
                    className={cn(
                      "px-4 py-2.5 text-sm font-medium border-b-2 transition-colors",
                      activeView === tab
                        ? "border-primary text-primary"
                        : "border-transparent text-text-muted hover:text-text-primary"
                    )}
                  >
                    {tab === "overview"
                      ? "Overview"
                      : tab === "change-log"
                      ? "Change Log"
                      : "Competitive Advantage"}
                  </button>
                ))}
              </div>

              {/* Price History Chart */}
              {priceHistory && (
                <div className="bg-white rounded-card border border-border p-4 sm:p-6 shadow-card mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-base font-bold text-text-primary">Price History</h3>
                      <p className="text-2xs text-text-muted">Track competitor prices over time</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={period}
                        onChange={(e) => setPeriod(parseInt(e.target.value))}
                        className="text-xs border border-border rounded-input px-2 py-1.5 bg-surface-raised text-text-primary focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        <option value={7}>Last 7 Days</option>
                        <option value={14}>Last 14 Days</option>
                        <option value={30}>Last 30 Days</option>
                      </select>
                    </div>
                  </div>

                  {/* SVG Chart */}
                  <PriceHistoryChart data={priceHistory} />

                  {/* Legend */}
                  <div className="flex flex-wrap items-center gap-3 mt-4">
                    {priceHistory.competitors.map((comp, idx) => (
                      <div key={comp} className="flex items-center gap-1.5">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                        />
                        <span className="text-2xs text-text-muted">{comp}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Competitor Profiles */}
              {competitors.length > 0 && (
                <div className="bg-white rounded-card border border-border p-4 sm:p-6 shadow-card mb-6">
                  <h3 className="text-base font-bold text-text-primary mb-4">
                    Competitor Pricing
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-2 px-3 text-2xs font-semibold text-text-muted uppercase">
                            Retailer
                          </th>
                          <th className="text-right py-2 px-3 text-2xs font-semibold text-text-muted uppercase">
                            Price
                          </th>
                          <th className="text-center py-2 px-3 text-2xs font-semibold text-text-muted uppercase">
                            Stock
                          </th>
                          <th className="text-right py-2 px-3 text-2xs font-semibold text-text-muted uppercase">
                            vs You
                          </th>
                          <th className="text-right py-2 px-3 text-2xs font-semibold text-text-muted uppercase">
                            Updated
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {competitors.map((comp) => (
                          <tr
                            key={comp.id}
                            className="border-b border-border/50 hover:bg-surface-raised/50 transition-colors"
                          >
                            <td className="py-2.5 px-3">
                              <div className="flex items-center gap-2">
                                <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center text-primary text-2xs font-bold">
                                  {comp.name.charAt(0)}
                                </div>
                                <div>
                                  <p className="font-medium text-text-primary">{comp.name}</p>
                                  {comp.website && (
                                    <p className="text-2xs text-text-muted flex items-center gap-0.5">
                                      {comp.website.replace("https://", "")}
                                      <ExternalLink className="h-2.5 w-2.5" />
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-right font-semibold text-text-primary">
                              {comp.currentPrice
                                ? `₹${comp.currentPrice.toLocaleString("en-IN")}`
                                : "—"}
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <span
                                className={cn(
                                  "text-2xs font-medium px-2 py-0.5 rounded-pill",
                                  comp.inStock
                                    ? "bg-success/10 text-success"
                                    : "bg-danger/10 text-danger"
                                )}
                              >
                                {comp.inStock ? "In Stock" : "Out"}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              {comp.priceDiffFromYou !== null ? (
                                <span
                                  className={cn(
                                    "text-xs font-medium",
                                    comp.priceDiffFromYou < 0 ? "text-success" : comp.priceDiffFromYou > 0 ? "text-danger" : "text-text-muted"
                                  )}
                                >
                                  {comp.priceDiffFromYou > 0 ? "+" : ""}
                                  {comp.priceDiffFromYou}%
                                </span>
                              ) : (
                                "—"
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-right text-2xs text-text-muted">
                              {new Date(comp.lastUpdated).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                              })}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* AI Market Insight */}
              <div className="bg-white rounded-card border border-border p-4 sm:p-6 shadow-card mb-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-input bg-primary/10 flex items-center justify-center">
                      <Sparkles className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-text-primary">AI Market Analysis</h3>
                      <p className="text-2xs text-text-muted">AI Analysis by Worthly</p>
                    </div>
                  </div>
                  <button
                    onClick={handleAiInsight}
                    disabled={aiLoading}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-primary/10 text-primary rounded-input hover:bg-primary/20 transition-colors disabled:opacity-50"
                  >
                    {aiLoading ? (
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Brain className="h-3.5 w-3.5" />
                    )}
                    {aiInsight ? "Regenerate" : "Generate Analysis"}
                  </button>
                </div>

                {!aiInsight && !aiLoading && (
                  <div className="text-center py-8">
                    <Sparkles className="h-10 w-10 text-primary/30 mx-auto mb-3" />
                    <p className="text-sm text-text-muted">
                      Click &quot;Generate Analysis&quot; to get AI-powered market insights
                    </p>
                    <p className="text-2xs text-text-muted mt-1">
                      AI runs only when you request it — no automatic analysis
                    </p>
                  </div>
                )}

                {aiLoading && (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mx-auto mb-3" />
                    <p className="text-sm text-text-muted">Analyzing market data...</p>
                  </div>
                )}

                {aiInsight && !aiLoading && (
                  <div className="space-y-4">
                    <p className="text-sm text-text-primary leading-relaxed">
                      {aiInsight.summary}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3 bg-surface-raised rounded-input">
                        <p className="text-2xs font-semibold text-text-muted uppercase mb-1">
                          Pricing Strategy
                        </p>
                        <p className="text-sm text-text-primary">{aiInsight.pricingStrategy}</p>
                      </div>
                      <div className="p-3 bg-surface-raised rounded-input">
                        <p className="text-2xs font-semibold text-text-muted uppercase mb-1">
                          Market Trend
                        </p>
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "text-xs font-semibold px-2 py-0.5 rounded-pill capitalize",
                              aiInsight.marketTrend === "rising" && "bg-success/10 text-success",
                              aiInsight.marketTrend === "falling" && "bg-danger/10 text-danger",
                              aiInsight.marketTrend === "stable" && "bg-info/10 text-info"
                            )}
                          >
                            {aiInsight.marketTrend}
                          </span>
                          <span
                            className={cn(
                              "text-xs font-semibold px-2 py-0.5 rounded-pill capitalize",
                              aiInsight.riskLevel === "low" && "bg-success/10 text-success",
                              aiInsight.riskLevel === "medium" && "bg-warning/10 text-warning",
                              aiInsight.riskLevel === "high" && "bg-danger/10 text-danger"
                            )}
                          >
                            {aiInsight.riskLevel} risk
                          </span>
                        </div>
                      </div>
                    </div>

                    {aiInsight.recommendations.length > 0 && (
                      <div className="p-3 bg-primary/5 rounded-input border border-primary/10">
                        <p className="text-2xs font-semibold text-primary uppercase mb-2">
                          Recommendations
                        </p>
                        <ul className="space-y-1.5">
                          {aiInsight.recommendations.map((rec, idx) => {
                            idCounterRef.current += 1;
                            return (
                              <li
                                key={`rec-${idCounterRef.current}`}
                                className="flex items-start gap-2 text-sm text-text-primary"
                              >
                                <span className="h-5 w-5 rounded-full bg-primary/10 text-primary text-2xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                                  {idx + 1}
                                </span>
                                {rec}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}

                    <p className="text-2xs text-text-muted italic">
                      AI Analysis by Worthly — Based on sample demo data. Not real market data.
                    </p>
                  </div>
                )}
              </div>
            </>
          )}

          {/* ========================================================== */}
          {/*  CHANGE LOG VIEW                                             */}
          {/* ========================================================== */}
          {!loading && activeView === "change-log" && (
            <div className="bg-white rounded-card border border-border p-4 sm:p-6 shadow-card">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-text-primary">Change Log</h3>
                  <p className="text-2xs text-text-muted">
                    Recent price and stock changes across competitors
                  </p>
                </div>
                {changeLog && (
                  <div className="flex items-center gap-2">
                    <span className="text-2xs bg-primary/10 text-primary font-medium px-2 py-0.5 rounded-pill">
                      {changeLog.priceChanges} price
                    </span>
                    <span className="text-2xs bg-warning/10 text-warning font-medium px-2 py-0.5 rounded-pill">
                      {changeLog.stockChanges} stock
                    </span>
                    <span className="text-2xs text-text-muted">today</span>
                  </div>
                )}
              </div>

              {changeLog && changeLog.entries.length > 0 ? (
                <div className="space-y-2">
                  {changeLog.entries.slice(0, 30).map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center gap-3 p-3 rounded-input bg-surface-raised/50 hover:bg-surface-raised transition-colors"
                    >
                      <div
                        className={cn(
                          "h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0",
                          entry.changeType === "price_decrease" && "bg-success/10 text-success",
                          entry.changeType === "price_increase" && "bg-danger/10 text-danger",
                          entry.changeType === "stock_in" && "bg-info/10 text-info",
                          entry.changeType === "stock_out" && "bg-warning/10 text-warning"
                        )}
                      >
                        {entry.changeType === "price_decrease" && (
                          <ArrowDownRight className="h-4 w-4" />
                        )}
                        {entry.changeType === "price_increase" && (
                          <ArrowUpRight className="h-4 w-4" />
                        )}
                        {(entry.changeType === "stock_in" ||
                          entry.changeType === "stock_out") && (
                          <Package className="h-4 w-4" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-text-primary">
                          {entry.competitorName}
                        </p>
                        <p className="text-2xs text-text-muted">
                          {entry.changeType === "price_decrease" &&
                            `Price dropped from ₹${entry.oldPrice?.toLocaleString("en-IN")} to ₹${entry.newPrice?.toLocaleString("en-IN")}`}
                          {entry.changeType === "price_increase" &&
                            `Price increased from ₹${entry.oldPrice?.toLocaleString("en-IN")} to ₹${entry.newPrice?.toLocaleString("en-IN")}`}
                          {entry.changeType === "stock_in" &&
                            `Product back in stock at ₹${entry.newPrice?.toLocaleString("en-IN")}`}
                          {entry.changeType === "stock_out" && "Product went out of stock"}
                        </p>
                      </div>

                      {entry.percentChange !== null && (
                        <span
                          className={cn(
                            "text-xs font-semibold px-2 py-0.5 rounded-pill flex-shrink-0",
                            entry.changeType === "price_decrease"
                              ? "bg-success/10 text-success"
                              : "bg-danger/10 text-danger"
                          )}
                        >
                          {entry.changeType === "price_decrease" ? "-" : "+"}
                          {entry.percentChange}%
                        </span>
                      )}

                      <span className="text-2xs text-text-muted flex-shrink-0">
                        {new Date(entry.detectedAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10">
                  <Clock className="h-10 w-10 text-text-muted/30 mx-auto mb-3" />
                  <p className="text-sm text-text-muted">No change log entries yet</p>
                  <p className="text-2xs text-text-muted mt-1">
                    Seed intelligence data to see price changes
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ========================================================== */}
          {/*  COMPETITIVE ADVANTAGE VIEW                                  */}
          {/* ========================================================== */}
          {!loading && activeView === "competitive-advantage" && (
            <div className="space-y-6">
              {competitiveAdvantage ? (
                <>
                  <div className="bg-white rounded-card border border-border p-4 sm:p-6 shadow-card">
                    <h3 className="text-base font-bold text-text-primary mb-4">
                      Competitive Advantage Analysis
                    </h3>

                    {/* Key metrics */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                      <div className="p-3 bg-surface-raised rounded-input text-center">
                        <p className="text-2xs text-text-muted font-medium uppercase">
                          Your Price
                        </p>
                        <p className="text-lg font-bold text-text-primary">
                          ₹{competitiveAdvantage.yourPrice.toLocaleString("en-IN")}
                        </p>
                      </div>
                      <div className="p-3 bg-surface-raised rounded-input text-center">
                        <p className="text-2xs text-text-muted font-medium uppercase">
                          Market Average
                        </p>
                        <p className="text-lg font-bold text-text-primary">
                          ₹{competitiveAdvantage.marketAverage.toLocaleString("en-IN")}
                        </p>
                      </div>
                      <div className="p-3 bg-surface-raised rounded-input text-center">
                        <p className="text-2xs text-text-muted font-medium uppercase">
                          Market Low
                        </p>
                        <p className="text-lg font-bold text-success">
                          ₹{competitiveAdvantage.marketLow.toLocaleString("en-IN")}
                        </p>
                      </div>
                      <div className="p-3 bg-surface-raised rounded-input text-center">
                        <p className="text-2xs text-text-muted font-medium uppercase">
                          Your Rank
                        </p>
                        <p className="text-lg font-bold text-primary">
                          #{competitiveAdvantage.position} of{" "}
                          {competitiveAdvantage.totalRetailers}
                        </p>
                      </div>
                    </div>

                    {/* Advantages & Disadvantages */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 bg-success/5 rounded-card border border-success/10">
                        <h4 className="text-sm font-bold text-success mb-2 flex items-center gap-1.5">
                          <ArrowUpRight className="h-4 w-4" />
                          Advantages
                        </h4>
                        <ul className="space-y-1.5">
                          {competitiveAdvantage.advantages.map((adv, idx) => {
                            idCounterRef.current += 1;
                            return (
                              <li
                                key={`adv-${idCounterRef.current}`}
                                className="text-sm text-text-primary flex items-start gap-2"
                              >
                                <span className="text-success mt-0.5">✓</span>
                                {adv}
                              </li>
                            );
                          })}
                          {competitiveAdvantage.advantages.length === 0 && (
                            <li className="text-sm text-text-muted italic">
                              No significant advantages detected
                            </li>
                          )}
                        </ul>
                      </div>

                      <div className="p-4 bg-danger/5 rounded-card border border-danger/10">
                        <h4 className="text-sm font-bold text-danger mb-2 flex items-center gap-1.5">
                          <ArrowDownRight className="h-4 w-4" />
                          Areas for Improvement
                        </h4>
                        <ul className="space-y-1.5">
                          {competitiveAdvantage.disadvantages.map((dis, idx) => {
                            idCounterRef.current += 1;
                            return (
                              <li
                                key={`dis-${idCounterRef.current}`}
                                className="text-sm text-text-primary flex items-start gap-2"
                              >
                                <span className="text-danger mt-0.5">✗</span>
                                {dis}
                              </li>
                            );
                          })}
                          {competitiveAdvantage.disadvantages.length === 0 && (
                            <li className="text-sm text-text-muted italic">
                              No significant disadvantages detected
                            </li>
                          )}
                        </ul>
                      </div>
                    </div>

                    {/* AI Insight */}
                    <div className="mt-4 p-4 bg-primary/5 rounded-card border border-primary/10">
                      <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="h-4 w-4 text-primary" />
                        <p className="text-sm font-bold text-primary">AI Insight</p>
                      </div>
                      <p className="text-sm text-text-primary leading-relaxed">
                        {competitiveAdvantage.aiInsight}
                      </p>
                    </div>
                  </div>

                  {/* Price Position Visual */}
                  <div className="bg-white rounded-card border border-border p-4 sm:p-6 shadow-card">
                    <h3 className="text-base font-bold text-text-primary mb-4">
                      Price Position Map
                    </h3>
                    <PricePositionBar
                      yourPrice={competitiveAdvantage.yourPrice}
                      marketLow={competitiveAdvantage.marketLow}
                      marketHigh={competitiveAdvantage.marketHigh}
                      marketAverage={competitiveAdvantage.marketAverage}
                    />
                  </div>
                </>
              ) : (
                <div className="bg-white rounded-card border border-border p-6 shadow-card text-center py-20">
                  <Trophy className="h-10 w-10 text-text-muted/30 mx-auto mb-3" />
                  <p className="text-sm text-text-muted">
                    Select a product to view competitive advantage analysis
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  SVG Price History Chart                                            */
/* ------------------------------------------------------------------ */
function PriceHistoryChart({ data }: { data: PriceHistoryResponse }) {
  if (!data.dataPoints.length || !data.competitors.length) {
    return (
      <div className="flex items-center justify-center h-48 text-sm text-text-muted">
        No price history data available. Seed intelligence data first.
      </div>
    );
  }

  const W = 800;
  const H = 300;
  const PAD = { top: 20, right: 20, bottom: 40, left: 60 };
  const chartW = W - PAD.left - PAD.right;
  const chartH = H - PAD.top - PAD.bottom;

  // Calculate price range
  let allPrices: number[] = [];
  for (const dp of data.dataPoints) {
    allPrices = allPrices.concat(Object.values(dp.prices));
  }
  const minP = Math.min(...allPrices) * 0.98;
  const maxP = Math.max(...allPrices) * 1.02;
  const priceRange = maxP - minP || 1;

  const xScale = (idx: number) => PAD.left + (idx / (data.dataPoints.length - 1 || 1)) * chartW;
  const yScale = (val: number) =>
    PAD.top + chartH - ((val - minP) / priceRange) * chartH;

  // Build paths per competitor
  const paths = data.competitors.map((comp, compIdx) => {
    const points = data.dataPoints
      .map((dp, dpIdx) => {
        const price = dp.prices[comp];
        if (price == null) return null;
        return `${xScale(dpIdx)},${yScale(price)}`;
      })
      .filter(Boolean);

    return {
      comp,
      color: CHART_COLORS[compIdx % CHART_COLORS.length],
      d: points.length > 0 ? `M ${points.join(" L ")}` : "",
    };
  });

  // Y-axis ticks (5 ticks)
  const yTicks = Array.from({ length: 5 }, (_, i) => {
    const val = minP + (i / 4) * priceRange;
    return { val: Math.round(val), y: yScale(val) };
  });

  // X-axis labels
  const xLabels = data.dataPoints
    .filter((_, i) => i % Math.max(1, Math.floor(data.dataPoints.length / 7)) === 0)
    .map((dp, _, arr) => {
      const idx = data.dataPoints.indexOf(dp);
      return {
        label: new Date(dp.date).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        }),
        x: xScale(idx),
      };
    });

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
      {/* Grid lines */}
      {yTicks.map((tick) => (
        <g key={`ytick-${tick.val}`}>
          <line
            x1={PAD.left}
            y1={tick.y}
            x2={W - PAD.right}
            y2={tick.y}
            stroke="#E2E8F0"
            strokeWidth="1"
            strokeDasharray="4 2"
          />
          <text
            x={PAD.left - 8}
            y={tick.y + 4}
            textAnchor="end"
            className="fill-current text-text-muted"
            style={{ fontSize: "10px" }}
          >
            ₹{tick.val.toLocaleString("en-IN")}
          </text>
        </g>
      ))}

      {/* X-axis labels */}
      {xLabels.map((item) => (
        <text
          key={`xlabel-${item.label}`}
          x={item.x}
          y={H - 8}
          textAnchor="middle"
          className="fill-current text-text-muted"
          style={{ fontSize: "10px" }}
        >
          {item.label}
        </text>
      ))}

      {/* Price lines */}
      {paths.map((path) =>
        path.d ? (
          <path
            key={`line-${path.comp}`}
            d={path.d}
            fill="none"
            stroke={path.color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null
      )}

      {/* Data points */}
      {paths.map((path) =>
        data.dataPoints.map((dp, dpIdx) => {
          const price = dp.prices[path.comp];
          if (price == null) return null;
          return (
            <circle
              key={`dot-${path.comp}-${dpIdx}`}
              cx={xScale(dpIdx)}
              cy={yScale(price)}
              r="3"
              fill={path.color}
              stroke="white"
              strokeWidth="1.5"
            />
          );
        })
      )}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Price Position Bar                                                 */
/* ------------------------------------------------------------------ */
function PricePositionBar({
  yourPrice,
  marketLow,
  marketHigh,
  marketAverage,
}: {
  yourPrice: number;
  marketLow: number;
  marketHigh: number;
  marketAverage: number;
}) {
  const range = marketHigh - marketLow || 1;
  const yourPos = ((yourPrice - marketLow) / range) * 100;
  const avgPos = ((marketAverage - marketLow) / range) * 100;

  return (
    <div className="relative">
      {/* Bar */}
      <div className="relative h-6 bg-gradient-to-r from-success/20 via-warning/20 to-danger/20 rounded-pill overflow-hidden">
        {/* Average marker */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-text-muted/40"
          style={{ left: `${Math.min(100, Math.max(0, avgPos))}%` }}
        />

        {/* Your price marker */}
        <div
          className="absolute top-0 bottom-0 w-1 bg-primary rounded-full shadow-md"
          style={{ left: `${Math.min(100, Math.max(0, yourPos))}%` }}
        />
      </div>

      {/* Labels */}
      <div className="flex justify-between mt-2 text-2xs text-text-muted">
        <span>₹{marketLow.toLocaleString("en-IN")} (Low)</span>
        <span className="text-primary font-medium">
          Your: ₹{yourPrice.toLocaleString("en-IN")}
        </span>
        <span>₹{marketHigh.toLocaleString("en-IN")} (High)</span>
      </div>
      <div className="text-center mt-1">
        <span className="text-2xs text-text-muted">
          <Minus className="h-3 w-3 inline" /> Market Average: ₹
          {marketAverage.toLocaleString("en-IN")}
        </span>
      </div>
    </div>
  );
}
