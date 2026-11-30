import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, AlertCircle } from "lucide-react";
import ProductsExplorer from "@/components/product/ProductsExplorer";
import { ProductGridSkeleton } from "@/components/product/ProductCardSkeleton";
import { getCategoriesCollection, getProductsCollection } from "@/lib/db/collections";
import { productSlugSchema } from "@/lib/validations/product";

export const dynamic = "force-dynamic";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: CategoryPageProps) {
  const { slug } = await params;
  if (!productSlugSchema.safeParse(slug).success) {
    return { title: "Category Not Found" };
  }
  try {
    const categoriesCol = await getCategoriesCollection();
    const category = await categoriesCol.findOne({ slug, isActive: true });
    if (!category) return { title: "Category Not Found" };
    return {
      title: `${category.name} Reviews & Ratings`,
      description: `Discover top-rated ${category.name.toLowerCase()} with genuine community feedback and AI pros/cons on Worthly.`,
    };
  } catch {
    return { title: "Category" };
  }
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;

  if (!productSlugSchema.safeParse(slug).success) {
    notFound();
  }

  let category: { name: string; slug: string; description: string; icon: string } | null = null;
  let productCount = 0;
  let dbError: string | null = null;

  try {
    const [categoriesCol, productsCol] = await Promise.all([
      getCategoriesCollection(),
      getProductsCollection(),
    ]);
    const doc = await categoriesCol.findOne({ slug, isActive: true });
    if (!doc) {
      notFound();
    }
    category = {
      name: doc.name,
      slug: doc.slug,
      description: doc.description,
      icon: doc.icon,
    };
    productCount = await productsCol.countDocuments({
      category: doc._id,
      isActive: true,
    });
  } catch (err: unknown) {
    // Let Next.js notFound() error propagate without swallowing it
    if (err instanceof Error && err.message === "NEXT_NOT_FOUND") {
      throw err;
    }
    const digest = (err as { digest?: string })?.digest;
    if (typeof digest === "string" && digest.startsWith("NEXT_")) {
      throw err;
    }
    dbError =
      err instanceof Error
        ? err.message
        : "Unable to connect to database.";
  }

  if (dbError || !category) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-lg mx-auto p-6 rounded-card bg-surface border border-danger/30 text-center">
          <AlertCircle className="h-8 w-8 text-danger mx-auto mb-3" />
          <h1 className="text-base font-semibold text-text-primary mb-1">
            Unable to load category
          </h1>
          <p className="text-xs text-text-muted mb-4">{dbError}</p>
          <Link href="/categories" className="text-xs text-primary hover:underline">
            Back to All Categories
          </Link>
        </div>
      </div>
    );
  }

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
              {productCount} {productCount === 1 ? "Product" : "Products"} cataloged
            </span>
          </div>
        </div>
      </div>

      {/* Dynamic Category Products Explorer */}
      <Suspense fallback={<ProductGridSkeleton count={8} />}>
        <ProductsExplorer
          lockedCategorySlug={category.slug}
          basePath={`/categories/${category.slug}`}
          hideCategoryBar
          hideHeader
        />
      </Suspense>
    </div>
  );
}
