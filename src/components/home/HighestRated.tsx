import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import { SAMPLE_PRODUCTS } from "@/lib/sample-data";

export default function HighestRated() {
  const highest = [...SAMPLE_PRODUCTS]
    .sort((a, b) => b.ratingStats.average - a.ratingStats.average)
    .slice(0, 4);

  return (
    <section className="py-14 border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary mb-1">
              <Star className="h-3.5 w-3.5 fill-primary" />
              <span>Consumer Choice</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
              Highest-Rated Products
            </h2>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              Consistently scoring 4.5 stars and above across verified buyers
            </p>
          </div>
          <Link
            href="/products?sort=rating_desc"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-primary hover:text-primary-light transition-colors"
          >
            <span>See top rated</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {highest.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
