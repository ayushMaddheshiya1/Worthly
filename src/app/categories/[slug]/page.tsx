import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, SlidersHorizontal } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import { CATEGORIES } from "@/lib/constants";
import { SAMPLE_PRODUCTS } from "@/lib/sample-data";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = CATEGORIES.find((c) => c.slug === slug);
  if (!category) return { title: "Category Not Found" };
  return {
    title: `${category.name} Reviews & Ratings`,
    description: `Discover top-rated ${category.name.toLowerCase()} with genuine community feedback and AI pros/cons on Worthly.`,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = CATEGORIES.find((c) => c.slug === slug);

  if (!category) {
    notFound();
  }

  const products = SAMPLE_PRODUCTS.filter((p) => p.category.slug === slug);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb / Back button */}
      <div className="mb-6">
        <Link
          href="/categories"
          className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Categories</span>
        </Link>
      </div>

      {/* Category Header */}
      <div className="p-6 sm:p-8 rounded-card bg-surface border border-border mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <span className="text-4xl p-3 rounded-card bg-surface-raised border border-border flex-shrink-0">
              {category.icon}
            </span>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
                {category.name}
              </h1>
              <p className="text-xs sm:text-sm text-text-muted mt-1 max-w-xl leading-relaxed">
                {category.description} — Community evaluations, authentic buyer pros & cons,
                and spec sheets.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-xs px-3 py-1 rounded-pill bg-surface-raised border border-border text-text-secondary font-medium">
              {products.length} {products.length === 1 ? "Product" : "Products"} cataloged
            </span>
          </div>
        </div>
      </div>

      {/* Product List */}
      {products.length > 0 ? (
        <div>
          <div className="flex items-center justify-between mb-6 pb-3 border-b border-border">
            <span className="text-xs text-text-muted">
              Showing {products.length} {products.length === 1 ? "result" : "results"}
            </span>
            <div className="flex items-center gap-2 text-xs text-text-muted">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Sorted by Community Rating</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-16 px-4 rounded-card bg-surface border border-border">
          <div className="text-4xl mb-3">🔍</div>
          <h3 className="text-base font-semibold text-text-primary mb-1">
            No products added in this category yet
          </h3>
          <p className="text-xs text-text-muted max-w-md mx-auto mb-6">
            Our community and moderators haven&apos;t added items to this category yet.
            Check back soon or explore other popular categories.
          </p>
          <Link
            href="/categories"
            className="inline-flex items-center justify-center h-9 px-4 text-xs font-medium rounded-input bg-primary text-black hover:bg-primary-dark transition-colors"
          >
            Explore Other Categories
          </Link>
        </div>
      )}
    </div>
  );
}
