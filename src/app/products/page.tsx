import Link from "next/link";
import { SlidersHorizontal, Sparkles } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import SearchBar from "@/components/search/SearchBar";
import { CATEGORIES } from "@/lib/constants";
import { SAMPLE_PRODUCTS } from "@/lib/sample-data";

export const metadata = {
  title: "Explore Products",
  description: "Browse and discover multi-category products with honest user reviews and AI insights.",
};

export default function ProductsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
            All Reviewed Products
          </h1>
          <p className="text-xs sm:text-sm text-text-muted mt-1">
            Community ratings, detailed pros/cons, and verified buyer breakdowns
          </p>
        </div>
        <div className="w-full md:w-80">
          <SearchBar placeholder="Filter products by name..." />
        </div>
      </div>

      {/* Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar text-xs">
        <Link
          href="/products"
          className="px-3 py-1.5 rounded-pill bg-primary text-black font-semibold flex-shrink-0"
        >
          All Categories
        </Link>
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.slug}
            href={`/categories/${cat.slug}`}
            className="px-3 py-1.5 rounded-pill bg-surface border border-border text-text-secondary hover:text-text-primary hover:border-border-light flex-shrink-0 transition-colors"
          >
            {cat.icon} {cat.name}
          </Link>
        ))}
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {SAMPLE_PRODUCTS.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
}
