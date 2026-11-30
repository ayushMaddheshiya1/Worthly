"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import type { CategorySummaryDTO } from "@/lib/db/products";

export default function PopularCategories() {
  const [categories, setCategories] = useState<CategorySummaryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/categories", { signal: controller.signal })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || "Failed to load categories");
        }
        setCategories(json.data || json.categories || []);
        setError(null);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Failed to load categories");
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  return (
    <section className="py-14 border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
              Explore Product Categories
            </h2>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              Browse reviews, user experiences, and specifications by department
            </p>
          </div>
          <Link
            href="/categories"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-primary hover:text-primary-light transition-colors"
          >
            <span>All {categories.length || 10} Categories</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div
                key={idx}
                className="p-4 rounded-card bg-surface border border-border animate-pulse h-32"
              />
            ))}
          </div>
        ) : error ? (
          <div className="p-6 rounded-card bg-surface border border-danger/30 text-center text-xs text-text-muted">
            {error}
          </div>
        ) : categories.length === 0 ? (
          <div className="p-6 rounded-card bg-surface border border-border text-center text-xs text-text-muted">
            No categories available yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/categories/${category.slug}`}
                className="group p-4 rounded-card bg-surface border border-border hover:border-primary/50 hover:bg-surface-raised transition-all duration-200 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-2xl group-hover:scale-110 transition-transform origin-left">
                    {category.icon}
                  </span>
                  <span className="text-2xs text-text-muted">
                    {category.productCount}
                  </span>
                </div>
                <div>
                  <h3 className="font-medium text-sm text-text-primary group-hover:text-primary transition-colors">
                    {category.name}
                  </h3>
                  <p className="text-2xs text-text-muted mt-0.5 line-clamp-1">
                    {category.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-6 text-center sm:hidden">
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary-light"
          >
            <span>View All Categories</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
