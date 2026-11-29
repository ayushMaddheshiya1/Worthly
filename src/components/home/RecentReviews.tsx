import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ThumbsUp, CheckCircle, MessageSquare } from "lucide-react";
import StarRating from "@/components/ui/StarRating";
import Avatar from "@/components/ui/Avatar";
import { SAMPLE_REVIEWS } from "@/lib/sample-data";
import { formatRelativeTime } from "@/lib/utils/format";

export default function RecentReviews() {
  return (
    <section className="py-14 border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary mb-1">
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Real Experiences</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
              Latest Community Reviews
            </h2>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              Honest feedback from people who actually spent their money
            </p>
          </div>
          <Link
            href="/products"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-primary hover:text-primary-light transition-colors"
          >
            <span>Explore all reviews</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SAMPLE_REVIEWS.map((review, i) => (
            <article
              key={i}
              className="p-5 rounded-card bg-surface border border-border flex flex-col justify-between hover:border-border-light transition-all duration-200"
            >
              <div>
                {/* Product link */}
                {review.product && (
                  <Link
                    href={`/products/${review.product.slug}`}
                    className="flex items-center gap-2.5 pb-3 mb-3 border-b border-border group"
                  >
                    <div className="h-9 w-9 rounded-input bg-surface-raised overflow-hidden flex-shrink-0 flex items-center justify-center">
                      <Image
                        src={review.product.thumbnail}
                        alt={review.product.name}
                        width={36}
                        height={36}
                        className="object-contain p-1"
                      />
                    </div>
                    <span className="text-xs font-medium text-text-primary group-hover:text-primary transition-colors line-clamp-1">
                      {review.product.name}
                    </span>
                  </Link>
                )}

                {/* Rating & Title */}
                <div className="flex items-center gap-2 mb-2">
                  <StarRating rating={review.rating} size="sm" />
                  {review.isVerifiedPurchase && (
                    <span className="inline-flex items-center gap-1 text-2xs text-success font-medium">
                      <CheckCircle className="h-3 w-3" />
                      Verified
                    </span>
                  )}
                </div>

                <h3 className="font-semibold text-sm text-text-primary mb-2 line-clamp-2">
                  &ldquo;{review.title}&rdquo;
                </h3>

                <p className="text-xs text-text-secondary leading-relaxed line-clamp-4 mb-4">
                  {review.body}
                </p>

                {/* Pros/Cons chips */}
                {review.pros && review.pros.length > 0 && (
                  <div className="mb-3 space-y-1">
                    <span className="text-2xs font-semibold text-success block">
                      PROS:
                    </span>
                    <p className="text-2xs text-text-muted line-clamp-2">
                      {review.pros.join(" • ")}
                    </p>
                  </div>
                )}
              </div>

              {/* Reviewer footer */}
              <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-text-muted">
                <div className="flex items-center gap-2">
                  <Avatar
                    src={review.user.image}
                    fallback={review.user.name}
                    size="xs"
                  />
                  <span className="text-2xs font-medium text-text-secondary">
                    {review.user.name}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-2xs">
                  <ThumbsUp className="h-3 w-3 text-text-muted" />
                  <span>{review.helpfulVotes}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
