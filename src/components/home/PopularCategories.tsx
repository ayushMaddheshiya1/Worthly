import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES } from "@/lib/constants";

export default function PopularCategories() {
  return (
    <section className="py-14 border-b border-white/5">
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
            <span>All 10 Categories</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
          {CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              href={`/categories/${category.slug}`}
              className="group p-4 rounded-card bg-surface border border-border hover:border-primary/50 hover:bg-surface-raised transition-all duration-200 flex flex-col justify-between"
            >
              <div className="text-2xl mb-3 group-hover:scale-110 transition-transform origin-left">
                {category.icon}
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
