import Link from "next/link";
import { ArrowRight, Layers, AlertCircle } from "lucide-react";
import { getCategoriesWithCounts, type CategorySummaryDTO } from "@/lib/db/products";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "All Categories",
  description:
    "Browse products by department on Worthly. Authentic community reviews and ratings.",
};

export default async function CategoriesPage() {
  let categories: CategorySummaryDTO[] = [];
  let dbError: string | null = null;

  try {
    categories = await getCategoriesWithCounts();
  } catch (err: unknown) {
    dbError =
      err instanceof Error
        ? err.message
        : "Unable to load categories from database.";
  }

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
          Find transparent community ratings, specs, and AI summaries across{" "}
          {categories.length || 10} consumer departments
        </p>
      </div>

      {/* Categories Grid / States */}
      {dbError ? (
        <div className="max-w-lg mx-auto p-6 rounded-card bg-surface border border-danger/30 text-center">
          <AlertCircle className="h-8 w-8 text-danger mx-auto mb-3" />
          <h2 className="text-base font-semibold text-text-primary mb-1">
            Database unavailable
          </h2>
          <p className="text-xs text-text-muted">{dbError}</p>
        </div>
      ) : categories.length === 0 ? (
        <div className="max-w-lg mx-auto p-8 rounded-card bg-surface border border-border text-center">
          <p className="text-sm text-text-secondary font-medium mb-1">
            No categories found in MongoDB
          </p>
          <p className="text-xs text-text-muted">
            Seed the database via <code className="text-primary">/api/seed</code> to populate categories.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => (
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
                    {cat.productCount} {cat.productCount === 1 ? "Product" : "Products"}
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
          ))}
        </div>
      )}
    </div>
  );
}
