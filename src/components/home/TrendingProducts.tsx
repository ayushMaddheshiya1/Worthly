import Link from "next/link";
import { ArrowRight, TrendingUp } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import { SAMPLE_PRODUCTS } from "@/lib/sample-data";

export default function TrendingProducts() {
  const trending = SAMPLE_PRODUCTS.filter((p) => p.isTrending).slice(0, 4);

  return (
    <section className="py-14 border-b border-white/5 bg-surface/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-warning mb-1">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>High Activity</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
              Trending Right Now
            </h2>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              Gaining the most reviews, comparisons, and views this week
            </p>
          </div>
          <Link
            href="/products?sort=popular"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-primary hover:text-primary-light transition-colors"
          >
            <span>Browse trending</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {trending.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
