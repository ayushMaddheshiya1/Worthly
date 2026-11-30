"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Star, X, Plus, AlertCircle, CheckCircle2 } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import type { RatingStats } from "@/types/product";
import type { EnrichedReviewDTO } from "@/lib/db/reviews";

interface ReviewFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: {
    _id: string;
    name: string;
    thumbnail: string;
    brand: { name: string };
  };
  existingReview?: EnrichedReviewDTO | null;
  onSuccess: (newReview: EnrichedReviewDTO, updatedStats?: RatingStats | null) => void;
}

const RATING_LABELS: Record<number, string> = {
  1: "Poor experience",
  2: "Below expectations",
  3: "Average / acceptable",
  4: "Very good quality",
  5: "Outstanding — highly recommended",
};

export default function ReviewFormModal({
  isOpen,
  onClose,
  product,
  existingReview,
  onSuccess,
}: ReviewFormModalProps) {
  const isEditing = Boolean(existingReview?._id);

  const [rating, setRating] = useState<number>(existingReview?.rating || 5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [title, setTitle] = useState(existingReview?.title || "");
  const [body, setBody] = useState(existingReview?.body || "");
  const [pros, setPros] = useState<string[]>(
    existingReview?.pros && existingReview.pros.length > 0 ? existingReview.pros : [""]
  );
  const [cons, setCons] = useState<string[]>(
    existingReview?.cons && existingReview.cons.length > 0 ? existingReview.cons : [""]
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleProChange = (index: number, val: string) => {
    const next = [...pros];
    next[index] = val;
    setPros(next);
  };

  const addProField = () => {
    if (pros.length < 8) setPros([...pros, ""]);
  };

  const removeProField = (index: number) => {
    setPros(pros.filter((_, i) => i !== index));
  };

  const handleConChange = (index: number, val: string) => {
    const next = [...cons];
    next[index] = val;
    setCons(next);
  };

  const addConField = () => {
    if (cons.length < 8) setCons([...cons, ""]);
  };

  const removeConField = (index: number) => {
    setCons(cons.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (rating < 1 || rating > 5) {
      setError("Please select a rating between 1 and 5 stars.");
      return;
    }

    if (title.trim().length < 3) {
      setError("Review title must be at least 3 characters long.");
      return;
    }

    if (body.trim().length < 10) {
      setError("Please write at least a 10-character description of your experience.");
      return;
    }

    setLoading(true);

    const cleanPros = pros.map((p) => p.trim()).filter(Boolean);
    const cleanCons = cons.map((c) => c.trim()).filter(Boolean);

    try {
      const url = isEditing
        ? `/api/reviews/${existingReview!._id}`
        : "/api/reviews";
      const method = isEditing ? "PATCH" : "POST";

      const payload = isEditing
        ? { rating, title: title.trim(), body: body.trim(), pros: cleanPros, cons: cleanCons }
        : {
            productId: product._id,
            rating,
            title: title.trim(),
            body: body.trim(),
            pros: cleanPros,
            cons: cleanCons,
          };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to submit review.");
      }

      const reviewResult: EnrichedReviewDTO = isEditing
        ? {
            ...existingReview!,
            rating: rating as 1 | 2 | 3 | 4 | 5,
            title: title.trim(),
            body: body.trim(),
            pros: cleanPros,
            cons: cleanCons,
          }
        : data.review;

      onSuccess(reviewResult, data.ratingStats);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const activeRating = hoverRating || rating;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
    >
      <div className="relative w-full max-w-2xl my-8 rounded-card bg-white border border-border shadow-2xl p-6 sm:p-8 animate-scale-in">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="absolute top-5 right-5 p-1.5 rounded-input text-text-muted hover:text-text-primary hover:bg-surface-raised transition-colors focus:outline-none"
          aria-label="Close review modal"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-4 pb-5 border-b border-border mb-6">
          <div className="relative h-14 w-14 rounded-input bg-surface-raised border border-border overflow-hidden flex-shrink-0">
            {product.thumbnail ? (
              <Image
                src={product.thumbnail}
                alt={product.name}
                fill
                className="object-contain p-1.5"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-text-muted text-xl">
                📦
              </div>
            )}
          </div>
          <div>
            <span className="text-2xs font-semibold text-primary uppercase tracking-wider">
              {product.brand.name}
            </span>
            <h2 id="review-modal-title" className="text-base sm:text-lg font-bold text-text-primary line-clamp-1">
              {isEditing ? "Edit Your Review" : "Write a Review"}
            </h2>
            <p className="text-xs text-text-muted line-clamp-1">{product.name}</p>
          </div>
        </div>

        {error && (
          <div className="mb-5 p-3 rounded-input bg-danger/10 border border-danger/20 flex items-center gap-2.5 text-danger text-xs animate-shake">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Rating Section */}
          <div>
            <label className="block text-sm font-semibold text-text-primary mb-2">
              Overall Rating <span className="text-danger">*</span>
            </label>
            <div className="flex items-center gap-1.5 mb-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 rounded transition-transform hover:scale-110 focus:outline-none"
                  aria-label={`Rate ${star} star`}
                >
                  <Star
                    className={`h-7 w-7 transition-colors ${
                      star <= activeRating
                        ? "fill-primary text-primary"
                        : "text-text-muted stroke-current"
                    }`}
                  />
                </button>
              ))}
              <span className="ml-3 text-xs font-medium text-text-secondary">
                {RATING_LABELS[activeRating] || ""}
              </span>
            </div>
          </div>

          {/* Review Title */}
          <div>
            <Input
              label="Review Headline / Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Phenomenal battery life and screen, but slow charging"
              required
              disabled={loading}
              maxLength={120}
            />
          </div>

          {/* Review Description */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1.5">
              Detailed Experience <span className="text-danger">*</span>
            </label>
            <textarea
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Share what surprised you, daily battery longevity, hardware quirks, or how it compares to your previous device..."
              required
              disabled={loading}
              className="w-full rounded-input border border-border bg-surface-raised px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-y min-h-[100px]"
            />
            <div className="flex justify-between items-center mt-1 text-3xs text-text-muted">
              <span>Minimum 10 characters</span>
              <span>{body.length} / 3000</span>
            </div>
          </div>

          {/* Pros & Cons Columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {/* Pros */}
            <div className="p-3.5 rounded-card bg-surface-raised border border-border space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-success flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Key Pros (Optional)
                </span>
                {pros.length < 5 && (
                  <button
                    type="button"
                    onClick={addProField}
                    className="text-2xs text-primary hover:underline flex items-center gap-0.5"
                  >
                    <Plus className="h-3 w-3" /> Add Pro
                  </button>
                )}
              </div>
              {pros.map((pro, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={pro}
                    onChange={(e) => handleProChange(idx, e.target.value)}
                    placeholder="e.g. Superb haptics"
                    disabled={loading}
                    className="flex-1 h-8 rounded-input bg-surface border border-border px-2.5 text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-success"
                  />
                  {pros.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeProField(idx)}
                      className="p-1 text-text-muted hover:text-danger"
                      aria-label="Remove pro"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Cons */}
            <div className="p-3.5 rounded-card bg-surface-raised border border-border space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-danger flex items-center gap-1.5">
                  <X className="h-3.5 w-3.5" />
                  Key Cons (Optional)
                </span>
                {cons.length < 5 && (
                  <button
                    type="button"
                    onClick={addConField}
                    className="text-2xs text-primary hover:underline flex items-center gap-0.5"
                  >
                    <Plus className="h-3 w-3" /> Add Con
                  </button>
                )}
              </div>
              {cons.map((con, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={con}
                    onChange={(e) => handleConChange(idx, e.target.value)}
                    placeholder="e.g. Heavy in pocket"
                    disabled={loading}
                    className="flex-1 h-8 rounded-input bg-surface border border-border px-2.5 text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-danger"
                  />
                  {cons.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeConField(idx)}
                      className="p-1 text-text-muted hover:text-danger"
                      aria-label="Remove con"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={loading}
            >
              {loading ? (isEditing ? "Updating..." : "Publishing...") : (isEditing ? "Save Changes" : "Submit Review")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
