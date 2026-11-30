"use client";

import React from "react";
import {
  Sparkles,
  CheckCircle,
  XCircle,
  Zap,
  Package,
  DollarSign,
  UserCheck,
  UserX,
  Award,
  AlertTriangle,
  RefreshCw,
  List,
  Loader2,
} from "lucide-react";
import Button from "@/components/ui/Button";
import type { GeminiProductAnalysis } from "@/lib/ai/gemini";

interface AiProductReviewCardProps {
  query: string;
  loading: boolean;
  error: string | null;
  data: GeminiProductAnalysis | null;
  onRetry: () => void;
}

function SectionCard({
  icon,
  title,
  children,
  accent,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  accent?: string;
}) {
  return (
    <div className="p-4 rounded-card bg-surface-raised border border-border">
      <div
        className={`flex items-center gap-2 mb-2 text-xs font-semibold uppercase tracking-wider ${accent || "text-text-secondary"}`}
      >
        {icon}
        {title}
      </div>
      {children}
    </div>
  );
}

function BulletList({
  items,
  colorClass,
  icon,
}: {
  items: string[];
  colorClass: string;
  icon: React.ReactNode;
}) {
  return (
    <ul className="space-y-1.5">
      {items.map((item, i) => (
        <li key={i} className={`flex items-start gap-2 text-xs ${colorClass}`}>
          <span className="mt-0.5 flex-shrink-0">{icon}</span>
          <span className="text-text-secondary leading-relaxed">{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function AiProductReviewCard({
  query,
  loading,
  error,
  data,
  onRetry,
}: AiProductReviewCardProps) {
  /* ---- Loading skeleton ---- */
  if (loading) {
    return (
      <div className="mt-10 p-6 rounded-card bg-surface border border-primary/30 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <Loader2 className="h-5 w-5 text-primary animate-spin flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-text-primary">
              Generating AI Recommendation…
            </p>
            <p className="text-xs text-text-muted">
              Analyzing details for{" "}
              <span className="text-primary font-medium">&ldquo;{query}&rdquo;</span>
            </p>
          </div>
        </div>
        <div className="space-y-3 animate-pulse">
          {[80, 60, 70, 50, 65].map((w, i) => (
            <div
              key={i}
              className="h-3 rounded bg-surface-raised"
              style={{ width: `${w}%` }}
            />
          ))}
        </div>
      </div>
    );
  }

  /* ---- Error state ---- */
  if (error) {
    return (
      <div className="mt-10 p-6 rounded-card bg-surface border border-danger/30">
        <div className="flex items-start gap-3 mb-4">
          <AlertTriangle className="h-5 w-5 text-danger flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-text-primary mb-1">
              AI Analysis Failed
            </p>
            <p className="text-xs text-text-muted">{error}</p>
          </div>
        </div>
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </Button>
      </div>
    );
  }

  /* ---- No data yet ---- */
  if (!data) return null;

  /* ---- Full AI Review Card ---- */
  return (
    <div className="mt-10">
      {/* Header banner */}
      <div className="mb-4 p-4 rounded-card bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-card bg-primary/20 border border-primary/30">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-bold text-text-primary">
                {data.productName}
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-pill bg-primary/20 border border-primary/30 text-primary text-2xs font-semibold uppercase tracking-wider">
                <Sparkles className="h-2.5 w-2.5" />
                AI Recommendation
              </span>
            </div>
            <p className="text-xs text-text-muted mt-0.5">
              Not in our database · AI Recommendation
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw className="h-3.5 w-3.5" />
          Regenerate
        </Button>
      </div>

      {/* Content grid */}
      <div className="space-y-4">
        {/* Overview */}
        <div className="p-5 rounded-card bg-surface border border-border">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2">
            Product Overview
          </h3>
          <p className="text-sm text-text-secondary leading-relaxed">{data.overview}</p>
        </div>

        {/* Key Features + Pros + Cons grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Key Features */}
          <SectionCard
            icon={<List className="h-3.5 w-3.5" />}
            title="Key Features"
            accent="text-text-secondary"
          >
            <BulletList
              items={data.keyFeatures}
              colorClass="text-text-muted"
              icon={<span className="text-primary">▸</span>}
            />
          </SectionCard>

          {/* Pros */}
          <SectionCard
            icon={<CheckCircle className="h-3.5 w-3.5" />}
            title="Pros"
            accent="text-success"
          >
            <BulletList
              items={data.pros}
              colorClass="text-text-muted"
              icon={<CheckCircle className="h-3 w-3 text-success flex-shrink-0" />}
            />
          </SectionCard>

          {/* Cons */}
          <SectionCard
            icon={<XCircle className="h-3.5 w-3.5" />}
            title="Cons"
            accent="text-danger"
          >
            <BulletList
              items={data.cons}
              colorClass="text-text-muted"
              icon={<XCircle className="h-3 w-3 text-danger flex-shrink-0" />}
            />
          </SectionCard>
        </div>

        {/* Detail fields grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SectionCard
            icon={<Zap className="h-3.5 w-3.5" />}
            title="Performance"
            accent="text-primary"
          >
            <p className="text-xs text-text-secondary leading-relaxed">{data.performance}</p>
          </SectionCard>

          <SectionCard
            icon={<Package className="h-3.5 w-3.5" />}
            title="Build Quality"
            accent="text-text-secondary"
          >
            <p className="text-xs text-text-secondary leading-relaxed">{data.buildQuality}</p>
          </SectionCard>

          <SectionCard
            icon={<DollarSign className="h-3.5 w-3.5" />}
            title="Value for Money"
            accent="text-success"
          >
            <p className="text-xs text-text-secondary leading-relaxed">{data.valueForMoney}</p>
          </SectionCard>

          <div className="grid grid-cols-1 gap-4">
            <SectionCard
              icon={<UserCheck className="h-3.5 w-3.5" />}
              title="Best For"
              accent="text-success"
            >
              <p className="text-xs text-text-secondary leading-relaxed">
                {data.recommendedFor}
              </p>
            </SectionCard>
            <SectionCard
              icon={<UserX className="h-3.5 w-3.5" />}
              title="Not Ideal For"
              accent="text-danger"
            >
              <p className="text-xs text-text-secondary leading-relaxed">
                {data.notRecommendedFor}
              </p>
            </SectionCard>
          </div>
        </div>

        {/* Final Verdict */}
        <div className="p-5 rounded-card bg-surface border border-primary/30 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Award className="h-4 w-4 text-primary" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">
              Final Verdict
            </h3>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed italic">
            &ldquo;{data.verdict}&rdquo;
          </p>
        </div>

        {/* Disclaimer */}
        <div className="p-3 rounded-card bg-surface-raised border border-border flex items-start gap-2 text-2xs text-text-muted">
          <AlertTriangle className="h-3.5 w-3.5 text-warning flex-shrink-0 mt-0.5" />
          <span>{data.disclaimer}</span>
        </div>
      </div>
    </div>
  );
}
