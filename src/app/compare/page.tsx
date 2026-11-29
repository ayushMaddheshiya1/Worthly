import Link from "next/link";
import Image from "next/image";
import { Scale, Sparkles, Star, CheckCircle2, XCircle, ArrowLeft } from "lucide-react";
import StarRating from "@/components/ui/StarRating";
import Button from "@/components/ui/Button";
import { SAMPLE_PRODUCTS } from "@/lib/sample-data";
import { formatPrice } from "@/lib/utils/format";

export const metadata = {
  title: "Compare Products Side-by-Side",
  description: "Compare technical specs, community ratings, price differences, and AI-driven pros/cons.",
};

export default function ComparePage() {
  // Select first 2 products for default comparison: iPhone 16 Pro Max vs Samsung Galaxy S24 Ultra
  const productA = SAMPLE_PRODUCTS[0];
  const productB = SAMPLE_PRODUCTS[3];

  const compared = [productA, productB];

  // All unique spec keys
  const specKeys = Array.from(
    new Set([
      ...Object.keys(productA.specifications),
      ...Object.keys(productB.specifications),
    ])
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Page Header */}
      <div className="mb-8">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors mb-4"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Products</span>
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-surface-raised border border-border text-xs text-primary font-medium mb-2">
              <Scale className="h-3.5 w-3.5" />
              <span>Head-to-Head Comparison</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
              Compare Products
            </h1>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              Side-by-side evaluation of specifications, community feedback, and AI consensus
            </p>
          </div>
        </div>
      </div>

      {/* AI Comparison Analysis Box */}
      <div className="p-6 rounded-card bg-surface border border-primary/30 mb-8 shadow-glow">
        <div className="flex items-center gap-2 mb-3">
          <div className="h-7 w-7 rounded-input bg-primary/20 text-primary flex items-center justify-center">
            <Sparkles className="h-4 w-4" />
          </div>
          <h2 className="text-sm font-bold text-text-primary">
            AI Comparison Verdict (Powered by Gemini)
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-text-secondary leading-relaxed mb-4">
          Both the <strong>{productA.name}</strong> and <strong>{productB.name}</strong> are premier flagship devices.
          Community reviews indicate the iPhone leads on video recording reliability, sustained battery runtime, and resale value.
          Conversely, the Galaxy S24 Ultra provides greater versatility via the built-in S-Pen, an anti-reflective display that dominates outdoor visibility, and faster 45W charging.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-input bg-surface-raised border border-border">
            <span className="font-semibold text-primary block mb-1">
              Pick {productA.brand.name} if:
            </span>
            <p className="text-2xs text-text-muted leading-relaxed">
              You prioritize multi-day battery endurance, seamless Apple ecosystem syncing, and pro video workflows.
            </p>
          </div>
          <div className="p-3 rounded-input bg-surface-raised border border-border">
            <span className="font-semibold text-primary block mb-1">
              Pick {productB.brand.name} if:
            </span>
            <p className="text-2xs text-text-muted leading-relaxed">
              You want stylus productivity, non-glare outdoor screen optics, and multi-lens zoom versatility.
            </p>
          </div>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="rounded-card bg-surface border border-border overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-border bg-surface-raised">
              <th className="p-4 w-1/4 text-xs font-semibold text-text-muted uppercase tracking-wider">
                Feature / Spec
              </th>
              {compared.map((product) => (
                <th key={product._id} className="p-4 w-3/8 align-top">
                  <div className="space-y-3">
                    <div
                      style={{ position: "relative" }}
                      className="relative h-32 w-full rounded-input bg-surface border border-border overflow-hidden"
                    >
                      <Image
                        src={product.thumbnail}
                        alt={product.name}
                        fill
                        className="object-contain p-2"
                      />
                    </div>
                    <div>
                      <span className="text-2xs font-semibold text-primary uppercase">
                        {product.brand.name}
                      </span>
                      <h3 className="font-semibold text-sm text-text-primary line-clamp-2">
                        {product.name}
                      </h3>
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <StarRating rating={product.ratingStats.average} size="sm" />
                        <span className="text-xs font-bold text-text-primary">
                          {product.ratingStats.average.toFixed(1)}
                        </span>
                        <span className="text-2xs text-text-muted">
                          ({product.ratingStats.totalReviews})
                        </span>
                      </div>
                      <div className="mt-2 text-sm font-bold text-text-primary">
                        {product.priceRange.min !== null &&
                          formatPrice(product.priceRange.min, product.priceRange.currency)}
                      </div>
                    </div>
                    <Link href={`/products/${product.slug}`} className="block">
                      <Button variant="secondary" size="sm" fullWidth>
                        Full Review
                      </Button>
                    </Link>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-xs sm:text-sm">
            {/* Community Rating */}
            <tr>
              <td className="p-4 font-medium text-text-secondary bg-surface-raised/40">
                Community Rating
              </td>
              {compared.map((p) => (
                <td key={p._id} className="p-4 text-text-primary">
                  <div className="font-semibold">{p.ratingStats.average.toFixed(1)} / 5.0</div>
                  <div className="text-2xs text-text-muted">
                    {p.ratingStats.totalReviews} verified reviews
                  </div>
                </td>
              ))}
            </tr>

            {/* Pros Comparison */}
            <tr>
              <td className="p-4 font-medium text-text-secondary bg-surface-raised/40">
                Top Advantages
              </td>
              {compared.map((p) => (
                <td key={p._id} className="p-4">
                  <ul className="space-y-1 text-xs text-text-secondary">
                    {p.pros.slice(0, 3).map((pro, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-success flex-shrink-0 mt-0.5" />
                        <span>{pro}</span>
                      </li>
                    ))}
                  </ul>
                </td>
              ))}
            </tr>

            {/* Cons Comparison */}
            <tr>
              <td className="p-4 font-medium text-text-secondary bg-surface-raised/40">
                Reported Drawbacks
              </td>
              {compared.map((p) => (
                <td key={p._id} className="p-4">
                  <ul className="space-y-1 text-xs text-text-secondary">
                    {p.cons.slice(0, 2).map((con, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <XCircle className="h-3.5 w-3.5 text-danger flex-shrink-0 mt-0.5" />
                        <span>{con}</span>
                      </li>
                    ))}
                  </ul>
                </td>
              ))}
            </tr>

            {/* Specifications */}
            {specKeys.map((key) => (
              <tr key={key}>
                <td className="p-4 font-medium text-text-secondary bg-surface-raised/40">
                  {key}
                </td>
                {compared.map((p) => (
                  <td key={p._id} className="p-4 text-text-primary">
                    {p.specifications[key] || "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
