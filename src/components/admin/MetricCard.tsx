"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

type Trend = "up" | "down";

interface MetricCardProps {
  title: string;
  value: number | string;
  change: number; // percentage change
  trend: Trend;
  icon: ReactNode;
}

export default function MetricCard({ title, value, change, trend, icon }: MetricCardProps) {
  const isUp = trend === "up";
  return (
    <div className="rounded-card border bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium text-gray-500">{title}</div>
        <div className="text-primary-600">{icon}</div>
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <div className="text-2xl font-semibold text-gray-900">{value}</div>
        <div
          className={cn(
            "flex items-center text-sm",
            isUp ? "text-green-600" : "text-red-600"
          )}
        >
          {isUp ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
          {Math.abs(change)}%
        </div>
      </div>
      {/* Placeholder sparkline – could be replaced with a real chart later */}
      <div className="mt-2 h-1 w-full bg-gray-200 rounded-full">
        <div
          className={cn(
            "h-full rounded-full",
            isUp ? "bg-green-500" : "bg-red-500"
          )}
          style={{ width: `${Math.min(Math.abs(change), 100)}%` }}
        />
      </div>
    </div>
  );
}
