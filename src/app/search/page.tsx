import Link from "next/link";
import { Search as SearchIcon, ArrowLeft } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import SearchBar from "@/components/search/SearchBar";
import { SAMPLE_PRODUCTS } from "@/lib/sample-data";

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export const metadata = {
  title: "Search Products",
  description: "Search across consumer electronics, home appliances, smartphones, and more on Worthly.",
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  const query = (q || "").trim().toLowerCase();

  const results = query
    ? SAMPLE_PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.brand.name.toLowerCase().includes(query) ||
          p.category.name.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query)
      )
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Search Header */}
      <div className="max-w-2xl mx-auto mb-10 text-center">
        <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight mb-2">
          Product Discovery Search
        </h1>
        <p className="text-xs sm:text-sm text-text-muted mb-6">
          Search by product name, brand, category, or hardware specification
        </p>

        <div className="shadow-lg">
          <SearchBar
            large
            autoFocus
            placeholder="Type a product or brand (e.g. Sony, iPhone, Dyson)..."
          />
        </div>
      </div>

      {/* Query Status */}
      {query && (
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-border text-xs text-text-muted">
          <span>
            Search results for: <strong className="text-text-primary">&ldquo;{query}&rdquo;</strong>
          </span>
          <span>
            {results.length} {results.length === 1 ? "product" : "products"} found
          </span>
        </div>
      )}

      {/* Results Grid or Empty State */}
      {results.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {results.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : query ? (
        <div className="text-center py-16 px-4 rounded-card bg-surface border border-border max-w-lg mx-auto">
          <div className="text-4xl mb-3">🔍</div>
          <h3 className="text-base font-semibold text-text-primary mb-1">
            No exact matches for &ldquo;{query}&rdquo;
          </h3>
          <p className="text-xs text-text-muted mb-6">
            Try checking for spelling errors, using simpler keywords, or browse our top categories.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {["iPhone", "Sony", "MacBook", "Dyson", "PlayStation"].map((term) => (
              <Link
                key={term}
                href={`/search?q=${encodeURIComponent(term)}`}
                className="px-3 py-1 text-xs rounded-pill bg-surface-raised border border-border text-text-secondary hover:text-text-primary hover:border-primary transition-colors"
              >
                {term}
              </Link>
            ))}
          </div>
        </div>
      ) : (
        /* Empty search state showing trending items */
        <div className="mt-8">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-text-muted mb-4">
            Trending Products to Explore
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SAMPLE_PRODUCTS.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
