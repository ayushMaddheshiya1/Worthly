import Link from "next/link";
import { ArrowRight, Layers } from "lucide-react";
import { CATEGORIES } from "@/lib/constants";
import { SAMPLE_PRODUCTS } from "@/lib/sample-data";

export const metadata = {
  title: "All Categories",
  description: "Browse products by department on Worthly. Authentic community reviews and ratings.",
};

export default function CategoriesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Page Header */}
      <div className="mb-10 text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-surface-raised border border-border text-xs text-text-secondary mb-3">
          <Layers className="h-3.5 w-3.5 text-primary" />
          <span>Browse Departments</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-text-primary tracking-tight">
          Product Categories
        </h1>
        <p className="text-sm text-text-muted mt-2">
          Find transparent community ratings, specs, and AI summaries across 10 consumer departments
        </p>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {CATEGORIES.map((cat) => {
          const productCount = SAMPLE_PRODUCTS.filter(
            (p) => p.category.slug === cat.slug
          ).length;

          return (
            <Link
              key={cat.slug}
              href={`/categories/${cat.slug}`}
              className="group p-6 rounded-card bg-surface border border-border hover:border-primary/40 hover:bg-surface-raised transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl p-2.5 rounded-card bg-surface-raised border border-border group-hover:scale-105 transition-transform inline-block">
                    {cat.icon}
                  </span>
                  <span className="text-xs text-text-muted font-medium px-2 py-0.5 rounded-pill bg-surface-raised border border-border">
                    {productCount} {productCount === 1 ? "Product" : "Products"}
                  </span>
                </div>
                <h2 className="text-lg font-semibold text-text-primary group-hover:text-primary transition-colors">
                  {cat.name}
                </h2>
                <p className="text-xs text-text-muted mt-1.5 leading-relaxed">
                  {cat.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-border flex items-center justify-between text-xs font-medium text-text-secondary group-hover:text-primary transition-colors">
                <span>View reviewed items</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
