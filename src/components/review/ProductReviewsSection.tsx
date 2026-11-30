"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  MessageSquarePlus,
  ThumbsUp,
  CheckCircle,
  Edit2,
  Trash2,
  AlertCircle,
  Filter,
  ArrowUpDown,
  Sparkles,
  Search,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Avatar from "@/components/ui/Avatar";
import StarRating from "@/components/ui/StarRating";
import RatingBar from "@/components/ui/RatingBar";
import ReviewFormModal from "./ReviewFormModal";
import { useAuth } from "@/context/AuthContext";
import { formatDate } from "@/lib/utils/format";
import type { RatingStats } from "@/types/product";
import type { EnrichedReviewDTO } from "@/lib/db/reviews";
import type { ProductReviewDTO } from "@/lib/db/products";

interface ProductReviewsSectionProps {
  productId: string;
  productSlug: string;
  productName: string;
  productThumbnail: string;
  productBrand: { name: string };
  initialRatingStats: RatingStats;
  initialReviews: (ProductReviewDTO | EnrichedReviewDTO)[];
}

export default function ProductReviewsSection({
  productId,
  productSlug,
  productName,
  productThumbnail,
  productBrand,
  initialRatingStats,
  initialReviews,
}: ProductReviewsSectionProps) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [reviews, setReviews] = useState<EnrichedReviewDTO[]>(() =>
    initialReviews.map((r) => ({
      ...r,
      status: ("status" in r && r.status) ? r.status : "approved",
    }))
  );
  const [ratingStats, setRatingStats] = useState<RatingStats>(initialRatingStats);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<EnrichedReviewDTO | null>(null);

  // Filters & sorting
  const [starFilter, setStarFilter] = useState<number | null>(null);
  const [reviewSearch, setReviewSearch] = useState("");
  const [sortBy, setSortBy] = useState<"recent" | "rating_desc" | "rating_asc">("recent");

  // Local vote trackers
  const [helpfulMap, setHelpfulMap] = useState<Record<string, { count: number; voted: boolean }>>({});
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Find if current user already submitted a review
  const userExistingReview = useMemo(() => {
    if (!user) return null;
    return reviews.find((r) => r.user._id === user._id) || null;
  }, [user, reviews]);

  const handleWriteReviewClick = () => {
    setActionError(null);
    if (authLoading) return;

    if (!user) {
      // Redirect genuinely unauthenticated user with return URL
      const redirectUrl = `/products/${productSlug}#reviews`;
      router.push(`/login?redirect=${encodeURIComponent(redirectUrl)}`);
      return;
    }

    if (userExistingReview) {
      // User already wrote a review; open modal to edit it
      setEditingReview(userExistingReview);
      setIsModalOpen(true);
    } else {
      setEditingReview(null);
      setIsModalOpen(true);
    }
  };

  const handleEditReview = (review: EnrichedReviewDTO) => {
    setActionError(null);
    setEditingReview(review);
    setIsModalOpen(true);
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!confirm("Are you sure you want to permanently delete your review?")) {
      return;
    }

    setActionError(null);
    setDeletingId(reviewId);

    try {
      const res = await fetch(`/api/reviews/${reviewId}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to delete review.");
      }

      setReviews((prev) => prev.filter((r) => r._id !== reviewId));

      if (data.ratingStats) {
        setRatingStats(data.ratingStats);
      } else {
        // Fallback local calculation
        const remaining = reviews.filter((r) => r._id !== reviewId);
        if (remaining.length === 0) {
          setRatingStats({
            average: 0,
            totalReviews: 0,
            distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
          });
        } else {
          const sum = remaining.reduce((acc, curr) => acc + curr.rating, 0);
          const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
          remaining.forEach((r) => {
            distribution[r.rating]++;
          });
          setRatingStats({
            average: Math.round((sum / remaining.length) * 10) / 10,
            totalReviews: remaining.length,
            distribution,
          });
        }
      }
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Failed to delete review.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleModalSuccess = (savedReview: EnrichedReviewDTO, updatedStats?: RatingStats | null) => {
    if (editingReview) {
      // Edit mode
      setReviews((prev) =>
        prev.map((r) => (r._id === savedReview._id ? { ...savedReview, isAuthor: true } : r))
      );
    } else {
      // Create mode
      setReviews((prev) => [{ ...savedReview, isAuthor: true }, ...prev]);
    }

    if (updatedStats) {
      setRatingStats(updatedStats);
    }
    setEditingReview(null);
    setIsModalOpen(false);
  };

  const handleHelpfulClick = (reviewId: string, currentVotes: number) => {
    setHelpfulMap((prev) => {
      const existing = prev[reviewId] || { count: currentVotes, voted: false };
      if (existing.voted) {
        return {
          ...prev,
          [reviewId]: { count: existing.count - 1, voted: false },
        };
      } else {
        return {
          ...prev,
          [reviewId]: { count: existing.count + 1, voted: true },
        };
      }
    });
  };

  // Filter and sort reviews
  const filteredAndSortedReviews = useMemo(() => {
    let result = [...reviews];

    if (starFilter !== null) {
      result = result.filter((r) => r.rating === starFilter);
    }

    const q = reviewSearch.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.body.toLowerCase().includes(q) ||
          r.pros?.some((p) => p.toLowerCase().includes(q)) ||
          r.cons?.some((c) => c.toLowerCase().includes(q))
      );
    }

    result.sort((a, b) => {
      if (sortBy === "rating_desc") return b.rating - a.rating;
      if (sortBy === "rating_asc") return a.rating - b.rating;
      // Default: recent
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return result;
  }, [reviews, starFilter, reviewSearch, sortBy]);

  return (
    <section id="reviews" className="mb-16 scroll-mt-24">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-4 border-b border-border">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-pill bg-primary/10 border border-primary/20 text-2xs text-primary font-medium mb-1.5">
            <Sparkles className="h-3 w-3" />
            <span>Community Verified</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
            Community Ratings & Experiences
          </h2>
          <p className="text-xs sm:text-sm text-text-muted mt-1">
            Authentic feedback submitted by registered Worthly members
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={handleWriteReviewClick}
          className="shadow-sm hover:shadow-primary/20 flex-shrink-0"
        >
          <MessageSquarePlus className="h-4 w-4" />
          <span>{userExistingReview ? "Edit Your Review" : "Write a Review"}</span>
        </Button>
      </div>

      {actionError && (
        <div className="mb-6 p-4 rounded-card bg-danger/10 border border-danger/30 text-danger text-xs flex items-center gap-2">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Rating Breakdown Card */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 rounded-card bg-surface border border-border mb-8 shadow-sm">
        <div className="md:col-span-4 flex flex-col items-center justify-center text-center p-4 border-b md:border-b-0 md:border-r border-border">
          <span className="text-5xl font-extrabold text-text-primary mb-2 tracking-tight">
            {ratingStats.average.toFixed(1)}
          </span>
          <StarRating rating={ratingStats.average} size="lg" className="mb-2" />
          <p className="text-xs text-text-muted">
            {ratingStats.totalReviews.toLocaleString()}{" "}
            {ratingStats.totalReviews === 1 ? "review" : "total reviews"}
          </p>
        </div>

        <div className="md:col-span-8 flex flex-col justify-center space-y-2 p-2">
          {[5, 4, 3, 2, 1].map((star) => {
            const count =
              ratingStats.distribution[
                star as keyof typeof ratingStats.distribution
              ] || 0;
            const isSelected = starFilter === star;

            return (
              <div
                key={star}
                onClick={() => setStarFilter(isSelected ? null : star)}
                className={`cursor-pointer rounded p-1 transition-colors ${
                  isSelected ? "bg-surface-raised border border-primary/40" : "hover:bg-surface-raised"
                }`}
                title={`Filter by ${star} star reviews`}
              >
                <RatingBar
                  star={star}
                  count={count}
                  total={ratingStats.totalReviews}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter and Sort Toolbar */}
      {reviews.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 p-3 rounded-card bg-surface-raised border border-border text-xs">
          {/* Star Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-text-muted font-medium mr-1 flex items-center gap-1">
              <Filter className="h-3 w-3" /> Filter:
            </span>
            <button
              type="button"
              onClick={() => setStarFilter(null)}
              className={`px-2.5 py-1 rounded-pill transition-colors ${
                starFilter === null
                  ? "bg-primary text-white font-semibold"
                  : "bg-surface border border-border text-text-secondary hover:text-text-primary"
              }`}
            >
              All ({reviews.length})
            </button>
            {[5, 4, 3, 2, 1].map((s) => {
              const count = reviews.filter((r) => r.rating === s).length;
              if (count === 0) return null;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStarFilter(starFilter === s ? null : s)}
                  className={`px-2.5 py-1 rounded-pill transition-colors flex items-center gap-1 ${
                    starFilter === s
                      ? "bg-primary text-white font-semibold"
                      : "bg-surface border border-border text-text-secondary hover:text-text-primary"
                  }`}
                >
                  <span>{s}★</span>
                  <span className="text-2xs opacity-80">({count})</span>
                </button>
              );
            })}
          </div>

          {/* Search & Sort controls */}
          <div className="flex flex-wrap items-center gap-2 ml-auto">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={reviewSearch}
                onChange={(e) => setReviewSearch(e.target.value)}
                placeholder="Search a specific review..."
                className="h-8 pl-8 pr-2.5 w-48 rounded-input bg-surface border border-border text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary"
              />
            </div>
            <span className="text-text-muted flex items-center gap-1">
              <ArrowUpDown className="h-3 w-3" /> Sort:
            </span>
            <select
              value={sortBy}
              aria-label="Sort reviews by"
              onChange={(e) =>
                setSortBy(e.target.value as "recent" | "rating_desc" | "rating_asc")
              }
              className="bg-surface border border-border rounded-input px-2.5 py-1 text-xs text-text-primary focus:outline-none focus:border-primary"
            >
              <option value="recent">Most Recent</option>
              <option value="rating_desc">Highest Rating</option>
              <option value="rating_asc">Lowest Rating</option>
            </select>
          </div>
        </div>
      )}

      {/* Reviews List */}
      {filteredAndSortedReviews.length > 0 ? (
        <div className="space-y-4">
          {filteredAndSortedReviews.map((rev) => {
            const isUserAuthor =
              rev.isAuthor || (user && user._id === rev.user._id);
            const helpfulState = helpfulMap[rev._id] || {
              count: rev.helpfulVotes,
              voted: false,
            };

            return (
              <article
                key={rev._id}
                className={`p-6 rounded-card bg-surface border transition-colors ${
                  isUserAuthor
                    ? "border-primary/40 bg-surface/90 shadow-sm"
                    : "border-border"
                }`}
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={rev.user.image}
                      fallback={rev.user.name}
                      size="md"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-text-primary">
                          {rev.user.name}
                        </h3>
                        {isUserAuthor && (
                          <span className="px-1.5 py-0.5 rounded text-2xs bg-primary/20 text-primary border border-primary/30 font-medium">
                            You
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-2xs text-text-muted mt-0.5">
                        <span>{formatDate(rev.createdAt)}</span>
                        {rev.isVerifiedPurchase && (
                          <span className="inline-flex items-center gap-1 text-success font-medium">
                            <CheckCircle className="h-3 w-3" />
                            Verified Buyer
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <StarRating rating={rev.rating} size="sm" />
                    {isUserAuthor && (
                      <div className="flex items-center gap-1 ml-2">
                        <button
                          type="button"
                          onClick={() => handleEditReview(rev)}
                          disabled={deletingId === rev._id}
                          className="p-1.5 rounded hover:bg-surface-raised text-text-muted hover:text-primary transition-colors"
                          title="Edit your review"
                          aria-label="Edit your review"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteReview(rev._id)}
                          disabled={deletingId === rev._id}
                          className="p-1.5 rounded hover:bg-danger/20 text-text-muted hover:text-danger transition-colors disabled:opacity-50"
                          title="Delete review"
                          aria-label="Delete review"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <h4 className="font-semibold text-sm text-text-primary mb-2">
                  &ldquo;{rev.title}&rdquo;
                </h4>
                <p className="text-xs sm:text-sm text-text-secondary leading-relaxed mb-4 whitespace-pre-line">
                  {rev.body}
                </p>

                {rev.pros && rev.pros.length > 0 && (
                  <div className="mb-2 text-xs flex flex-wrap items-baseline gap-1.5">
                    <span className="font-semibold text-success">PROS:</span>
                    <span className="text-text-muted">{rev.pros.join(" • ")}</span>
                  </div>
                )}
                {rev.cons && rev.cons.length > 0 && (
                  <div className="mb-4 text-xs flex flex-wrap items-baseline gap-1.5">
                    <span className="font-semibold text-danger">CONS:</span>
                    <span className="text-text-muted">{rev.cons.join(" • ")}</span>
                  </div>
                )}

                <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-text-muted">
                  <button
                    type="button"
                    onClick={() => handleHelpfulClick(rev._id, rev.helpfulVotes)}
                    className={`inline-flex items-center gap-1.5 transition-colors ${
                      helpfulState.voted
                        ? "text-primary font-medium"
                        : "text-text-muted hover:text-text-primary"
                    }`}
                  >
                    <ThumbsUp
                      className={`h-3.5 w-3.5 ${
                        helpfulState.voted ? "fill-primary text-primary" : ""
                      }`}
                    />
                    <span>
                      Helpful ({helpfulState.count})
                    </span>
                  </button>
                  <button
                    type="button"
                    className="text-text-muted hover:text-danger text-2xs transition-colors"
                  >
                    Report review
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="p-10 rounded-card bg-surface border border-border text-center max-w-lg mx-auto">
          <div className="text-3xl mb-3">💬</div>
          <h3 className="text-sm font-semibold text-text-primary mb-1">
            {starFilter !== null
              ? `No ${starFilter}★ reviews found`
              : "No community reviews yet"}
          </h3>
          <p className="text-xs text-text-muted mb-4">
            {starFilter !== null
              ? "Try selecting another star rating filter or clearing it."
              : `Be the first verified member to review ${productName}.`}
          </p>
          {starFilter !== null ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setStarFilter(null)}
            >
              Clear Filter
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              onClick={handleWriteReviewClick}
            >
              <MessageSquarePlus className="h-4 w-4" />
              Write the First Review
            </Button>
          )}
        </div>
      )}

      {/* Interactive Review Modal */}
      <ReviewFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingReview(null);
        }}
        product={{
          _id: productId,
          name: productName,
          thumbnail: productThumbnail,
          brand: productBrand,
        }}
        existingReview={editingReview}
        onSuccess={handleModalSuccess}
      />
    </section>
  );
}
