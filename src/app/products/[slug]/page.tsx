import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Star,
  ExternalLink,
  Sparkles,
  CheckCircle2,
  XCircle,
  Scale,
  Heart,
  Share2,
  ShieldAlert,
  ThumbsUp,
  CheckCircle,
  MessageSquarePlus,
  ArrowRight
} from "lucide-react";
import StarRating from "@/components/ui/StarRating";
import RatingBar from "@/components/ui/RatingBar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Avatar from "@/components/ui/Avatar";
import ProductCard from "@/components/product/ProductCard";
import { SAMPLE_PRODUCTS, SAMPLE_REVIEWS } from "@/lib/sample-data";
import { formatPrice } from "@/lib/utils/format";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = SAMPLE_PRODUCTS.find((p) => p.slug === slug);
  if (!product) return { title: "Product Not Found" };

  return {
    title: `${product.name} — Review, Specs & AI Consensus`,
    description: `Read authentic customer reviews, AI summary pros & cons, and specifications for ${product.name}. Rated ${product.ratingStats.average}★ on Worthly.`,
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = SAMPLE_PRODUCTS.find((p) => p.slug === slug);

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
    pros,
    cons,
    specifications,
    aiSummary
  } = product;

  // Reviews matching this product or generic sample
  const reviews = SAMPLE_REVIEWS;
  const relatedProducts = SAMPLE_PRODUCTS.filter((p) => p.slug !== slug).slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
            <Image
              src={images[0] || thumbnail}
              alt={name}
              fill
              className="object-contain p-6"
              priority
              sizes="(max-width: 768px) 100vw, 40vw"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-3">
              {images.map((img, idx) => (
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
                Based on <span className="font-semibold text-text-secondary">{ratingStats.totalReviews.toLocaleString()}</span> genuine community ratings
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
              <Link href={`/compare?p1=${slug}`} className="flex-1 min-w-[160px]">
                <Button variant="secondary" size="md" fullWidth>
                  <Scale className="h-4 w-4" />
                  Compare This Product
                </Button>
              </Link>
              <Link href="#reviews" className="flex-1 min-w-[160px]">
                <Button variant="primary" size="md" fullWidth>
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
                  href={`https://www.amazon.in/s?k=${encodeURIComponent(name)}`}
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

      {/* AI Review Summary (Powered by Google Gemini API) */}
      <section className="mb-12">
        <div className="p-6 sm:p-8 rounded-card bg-surface border border-primary/30 relative overflow-hidden shadow-glow">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-border mb-6">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-input bg-primary/20 text-primary flex items-center justify-center">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-text-primary flex items-center gap-2">
                  AI Review Consensus
                  <span className="text-2xs font-normal text-text-muted px-2 py-0.5 rounded-pill bg-surface-raised border border-border">
                    Gemini 1.5 Pro
                  </span>
                </h2>
                <p className="text-2xs text-text-muted">
                  Grounded in {ratingStats.totalReviews} verified community submissions
                </p>
              </div>
            </div>

            <Badge variant={aiSummary.sentiment === "positive" ? "success" : "warning"}>
              Sentiment: {aiSummary.sentiment.toUpperCase()}
            </Badge>
          </div>

          <p className="text-sm text-text-secondary leading-relaxed mb-6 font-light">
            {aiSummary.summary}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Pros */}
            <div className="p-4 rounded-input bg-surface-raised border border-border">
              <h3 className="text-xs font-semibold text-success flex items-center gap-1.5 mb-2.5">
                <CheckCircle2 className="h-4 w-4" />
                Frequently Praised Strengths
              </h3>
              <ul className="space-y-1.5 text-xs text-text-secondary">
                {aiSummary.pros.map((pro, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-success font-bold">•</span>
                    <span>{pro}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Cons */}
            <div className="p-4 rounded-input bg-surface-raised border border-border">
              <h3 className="text-xs font-semibold text-danger flex items-center gap-1.5 mb-2.5">
                <XCircle className="h-4 w-4" />
                Frequently Noted Disadvantages
              </h3>
              <ul className="space-y-1.5 text-xs text-text-secondary">
                {aiSummary.cons.map((con, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-danger font-bold">•</span>
                    <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Specifications Table */}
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

      {/* Rating Breakdown & Community Reviews Section */}
      <section id="reviews" className="mb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-4 border-b border-border">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
              Community Ratings & Experiences
            </h2>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              Transparent feedback submitted by registered Worthly members
            </p>
          </div>
          <Link href="/login">
            <Button variant="primary" size="sm">
              <MessageSquarePlus className="h-3.5 w-3.5" />
              Write Review
            </Button>
          </Link>
        </div>

        {/* Rating Breakdown Card */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 rounded-card bg-surface border border-border mb-8">
          <div className="md:col-span-4 flex flex-col items-center justify-center text-center p-4 border-b md:border-b-0 md:border-r border-border">
            <span className="text-5xl font-extrabold text-text-primary mb-2">
              {ratingStats.average.toFixed(1)}
            </span>
            <StarRating rating={ratingStats.average} size="lg" className="mb-2" />
            <p className="text-xs text-text-muted">
              {ratingStats.totalReviews.toLocaleString()} total reviews
            </p>
          </div>

          <div className="md:col-span-8 flex flex-col justify-center space-y-2 p-2">
            {[5, 4, 3, 2, 1].map((star) => (
              <RatingBar
                key={star}
                star={star}
                count={ratingStats.distribution[star as keyof typeof ratingStats.distribution] || 0}
                total={ratingStats.totalReviews}
              />
            ))}
          </div>
        </div>

        {/* Reviews List */}
        <div className="space-y-4">
          {reviews.map((rev, idx) => (
            <article key={idx} className="p-6 rounded-card bg-surface border border-border">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-3">
                  <Avatar src={rev.user.image} fallback={rev.user.name} size="md" />
                  <div>
                    <h3 className="text-sm font-semibold text-text-primary">
                      {rev.user.name}
                    </h3>
                    <div className="flex items-center gap-2 text-2xs text-text-muted">
                      <span>October 2026</span>
                      {rev.isVerifiedPurchase && (
                        <span className="inline-flex items-center gap-1 text-success font-medium">
                          <CheckCircle className="h-3 w-3" />
                          Verified Buyer
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <StarRating rating={rev.rating} size="sm" />
              </div>

              <h4 className="font-semibold text-sm text-text-primary mb-2">
                &ldquo;{rev.title}&rdquo;
              </h4>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed mb-4">
                {rev.body}
              </p>

              {rev.pros.length > 0 && (
                <div className="mb-2 text-xs">
                  <span className="font-semibold text-success mr-2">PROS:</span>
                  <span className="text-text-muted">{rev.pros.join(" • ")}</span>
                </div>
              )}
              {rev.cons.length > 0 && (
                <div className="mb-4 text-xs">
                  <span className="font-semibold text-danger mr-2">CONS:</span>
                  <span className="text-text-muted">{rev.cons.join(" • ")}</span>
                </div>
              )}

              <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-text-muted">
                <button className="inline-flex items-center gap-1.5 text-text-muted hover:text-text-primary transition-colors">
                  <ThumbsUp className="h-3.5 w-3.5" />
                  <span>Helpful ({rev.helpfulVotes})</span>
                </button>
                <button className="text-text-muted hover:text-danger text-2xs transition-colors">
                  Report review
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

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
