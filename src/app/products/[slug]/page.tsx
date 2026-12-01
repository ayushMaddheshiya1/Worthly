import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Star,
  ExternalLink,
  Scale,
  MessageSquarePlus,
  ArrowRight,
  Eye,
  AlertCircle,
} from "lucide-react";
import Button from "@/components/ui/Button";
import ProductCard from "@/components/product/ProductCard";
import ProductViewTracker from "@/components/product/ProductViewTracker";
import ProductReviewsSection from "@/components/review/ProductReviewsSection";
import AskWorthlyAiButton from "@/components/product/AskWorthlyAiButton";
import { getProductDetailBySlug, type ProductDetailDTO } from "@/lib/db/products";
import { productSlugSchema } from "@/lib/validations/product";
import { formatPrice } from "@/lib/utils/format";
import { IPHONE_16_PRO_MAX_IMAGE } from "@/lib/constants";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps) {
  const { slug } = await params;
  if (!productSlugSchema.safeParse(slug).success) {
    return { title: "Product Not Found" };
  }
  try {
    const product = await getProductDetailBySlug(slug);
    if (!product) return { title: "Product Not Found" };

    return {
      title: `${product.name} — Review, Specs & AI Consensus`,
      description: `Read authentic customer reviews, AI summary pros & cons, and specifications for ${product.name}. Rated ${product.ratingStats.average}★ on Worthly.`,
    };
  } catch {
    return { title: "Product Details" };
  }
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  if (!productSlugSchema.safeParse(slug).success) {
    notFound();
  }

  let product: ProductDetailDTO | null = null;
  let dbError: string | null = null;

  try {
    product = await getProductDetailBySlug(slug);
  } catch (err: unknown) {
    dbError =
      err instanceof Error
        ? err.message
        : "Unable to connect to database.";
  }

  if (dbError) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-lg mx-auto p-6 rounded-card bg-surface border border-danger/30 text-center">
          <AlertCircle className="h-8 w-8 text-danger mx-auto mb-3" />
          <h1 className="text-base font-semibold text-text-primary mb-1">
            Unable to load product
          </h1>
          <p className="text-xs text-text-muted mb-4">{dbError}</p>
          <Link href="/products" className="text-xs text-primary hover:underline">
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  if (!product) {
    notFound();
  }

  const {
    name,
    brand,
    category,
    thumbnail,
    images,
    description,
    priceRange,
    ratingStats,
    specifications,
    viewCount,
    reviews,
    relatedProducts,
  } = product;
  // Older seeded records may still contain the previous broken gallery URL.
  const galleryImages = slug === "apple-iphone-16-pro-max"
    ? [IPHONE_16_PRO_MAX_IMAGE]
    : images;
  const galleryThumbnail = slug === "apple-iphone-16-pro-max"
    ? galleryImages[0]
    : thumbnail;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Client view tracker — increments viewCount once per session */}
      <ProductViewTracker slug={slug} />

      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-text-muted mb-6">
        <Link href="/" className="hover:text-text-primary">Home</Link>
        <span>/</span>
        <Link href="/categories" className="hover:text-text-primary">Categories</Link>
        <span>/</span>
        <Link href={`/categories/${category.slug}`} className="hover:text-text-primary">{category.name}</Link>
        <span>/</span>
        <span className="text-text-secondary truncate max-w-xs">{name}</span>
      </nav>

      {/* Top Product Section: Gallery + Main Specs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-12">
        {/* Left: Product Images Gallery */}
        <div className="lg:col-span-5 space-y-4">
          <div
            style={{ position: "relative" }}
            className="relative h-80 sm:h-96 w-full rounded-card bg-surface border border-border overflow-hidden"
          >
            {galleryImages[0] || galleryThumbnail ? (
              <Image
                src={galleryImages[0] || galleryThumbnail}
                alt={name}
                fill
                className="object-contain p-6"
                priority
                sizes="(max-width: 768px) 100vw, 40vw"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-text-muted text-5xl">
                📦
              </div>
            )}
          </div>
          {galleryImages.length > 1 && (
            <div className="flex gap-3">
              {galleryImages.map((img, idx) => (
                <div
                  key={idx}
                  style={{ position: "relative" }}
                  className="relative h-16 w-16 rounded-input bg-surface border border-primary/50 overflow-hidden cursor-pointer"
                >
                  <Image src={img} alt={`${name} preview ${idx}`} fill className="object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Details & Overview */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div>
            {/* Brand & Category Tags */}
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                {brand.name}
              </span>
              <span className="text-border-light">•</span>
              <Link
                href={`/categories/${category.slug}`}
                className="text-xs text-text-muted hover:text-text-primary"
              >
                {category.name}
              </Link>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight mb-3">
              {name}
            </h1>

            {/* Rating & Review Counter */}
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-pill bg-surface-raised border border-border">
                <Star className="h-4 w-4 fill-primary text-primary" />
                <span className="text-sm font-bold text-text-primary">
                  {ratingStats.average.toFixed(1)}
                </span>
                <span className="text-xs text-text-muted">/ 5.0</span>
              </div>
              <span className="text-xs text-text-muted">
                Based on{" "}
                <span className="font-semibold text-text-secondary">
                  {ratingStats.totalReviews.toLocaleString()}
                </span>{" "}
                genuine community ratings
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-text-muted">
                <Eye className="h-3.5 w-3.5" />
                <span>{viewCount.toLocaleString()} views</span>
              </span>
            </div>

            {/* Estimated Price Range */}
            {priceRange.min !== null && (
              <div className="p-3.5 rounded-input bg-surface border border-border mb-6">
                <span className="text-2xs font-semibold uppercase tracking-wider text-text-muted block mb-0.5">
                  Retail Price Range
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-text-primary">
                    {formatPrice(priceRange.min, priceRange.currency)}
                  </span>
                  {priceRange.max && priceRange.max !== priceRange.min && (
                    <span className="text-sm text-text-muted">
                      – {formatPrice(priceRange.max, priceRange.currency)}
                    </span>
                  )}
                  <span className="text-2xs text-text-muted ml-auto">
                    *Prices vary across external stores
                  </span>
                </div>
              </div>
            )}

            <p className="text-sm text-text-secondary leading-relaxed mb-6">
              {description}
            </p>
          </div>

          {/* Action Row & External Retailer Links */}
          <div className="space-y-4 pt-4 border-t border-border">
            <div className="flex flex-wrap items-center gap-3">
              <AskWorthlyAiButton
                product={{
                  _id: product._id,
                  name,
                  slug,
                  brand: brand.name,
                  thumbnail: galleryThumbnail,
                }}
              />
              <Link href={`/compare?p1=${slug}`} className="flex-1 min-w-[160px]">
                <Button variant="secondary" size="md" fullWidth>
                  <Scale className="h-4 w-4" />
                  Compare This Product
                </Button>
              </Link>
              <Link href="#reviews" className="flex-1 min-w-[160px]">
                <Button variant="outline" size="md" fullWidth>
                  <MessageSquarePlus className="h-4 w-4" />
                  Write a Review
                </Button>
              </Link>
            </div>

            {/* External Purchase Links Disclosure */}
            <div className="p-3 rounded-input bg-surface-raised border border-border text-xs text-text-muted space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-medium text-text-secondary flex items-center gap-1.5">
                  <ExternalLink className="h-3.5 w-3.5" />
                  External Retailer Links:
                </span>
                <span className="text-2xs text-text-muted">Affiliate Disclosure</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={slug === "apple-iphone-16-pro-max"
                    ? "https://www.amazon.in/dp/B0DGHYDZR9"
                    : `https://www.amazon.in/s?k=${encodeURIComponent(name)}`}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="px-3 py-1.5 rounded-input bg-surface border border-border text-text-primary hover:border-primary text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>Check on Amazon</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={`https://www.flipkart.com/search?q=${encodeURIComponent(name)}`}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="px-3 py-1.5 rounded-input bg-surface border border-border text-text-primary hover:border-primary text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>Check on Flipkart</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <p className="text-2xs text-text-muted italic pt-1">
                Worthly does not sell products directly. We direct you to trusted retailers and may earn an affiliate commission at zero additional cost to you.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications Table */}
      {Object.keys(specifications).length > 0 && (
        <section className="mb-12">
          <h2 className="text-xl font-bold text-text-primary tracking-tight mb-4">
            Technical Specifications
          </h2>
          <div className="rounded-card bg-surface border border-border overflow-hidden">
            <div className="divide-y divide-border">
              {Object.entries(specifications).map(([key, value]) => (
                <div key={key} className="grid grid-cols-1 sm:grid-cols-3 p-3.5 text-xs sm:text-sm">
                  <span className="font-medium text-text-secondary">{key}</span>
                  <span className="sm:col-span-2 text-text-primary font-normal mt-0.5 sm:mt-0">
                    {String(value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Rating Breakdown & Interactive Community Reviews Section */}
      <ProductReviewsSection
        productId={product._id}
        productSlug={slug}
        productName={name}
        productThumbnail={galleryThumbnail}
        productBrand={brand}
        initialRatingStats={ratingStats}
        initialReviews={reviews}
      />

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-text-primary tracking-tight">
              Related Alternatives
            </h2>
            <Link
              href={`/categories/${category.slug}`}
              className="text-xs font-medium text-primary hover:text-primary-light inline-flex items-center gap-1"
            >
              <span>More in {category.name}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {relatedProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
