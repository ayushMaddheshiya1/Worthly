"use client";

import { Lock } from "lucide-react";
import { useAdminAuth } from "@/components/admin/AdminGuard";
import IntelligenceDashboardClient from "@/components/intelligence/IntelligenceDashboardClient";
import { cn } from "@/lib/utils/cn";

export default function AdminAnalyticsPage() {
  const { can, darkMode } = useAdminAuth();

  if (!can("analytics.view")) {
    return (
      <div
        className={cn(
          "rounded-card border p-10 text-center",
          darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-border"
        )}
      >
        <Lock className="h-10 w-10 text-danger mx-auto mb-3" />
        <h2 className="text-lg font-bold">Access Restricted</h2>
        <p className="text-xs text-text-muted mt-1">
          Your role does not have permission to view analytics &amp; market intelligence.
        </p>
      </div>
    );
  }

  return (
    <div className="-m-4 sm:-m-6">
      <IntelligenceDashboardClient />
    </div>
  );
}
