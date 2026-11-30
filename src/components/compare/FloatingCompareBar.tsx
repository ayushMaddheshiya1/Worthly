"use client";

import React from "react";
import Image from "next/image";
import { ArrowLeftRight, X, Trash2, AlertCircle } from "lucide-react";
import { useCompare } from "@/context/CompareContext";
import Button from "@/components/ui/Button";

export default function FloatingCompareBar() {
  const {
    selectedProducts,
    removeProduct,
    clearAll,
    openModal,
    isModalOpen,
    limitWarning,
    clearLimitWarning,
  } = useCompare();

  if (selectedProducts.length === 0 || isModalOpen) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[95%] max-w-3xl animate-slide-up">
      {limitWarning && (
        <div className="mb-2 mx-auto w-fit px-3.5 py-1.5 rounded-pill bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium shadow-md flex items-center gap-2">
          <AlertCircle className="h-3.5 w-3.5 text-amber-600" />
          <span>{limitWarning}</span>
          <button
            type="button"
            onClick={clearLimitWarning}
            className="text-amber-700 hover:text-amber-950"
            aria-label="Dismiss warning"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      <div className="bg-white/95 backdrop-blur-md border border-border rounded-card shadow-card-hover px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Selected Thumbnails + Count */}
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {selectedProducts.map((p) => (
              <div
                key={p._id}
                className="relative h-9 w-9 rounded-lg bg-surface-raised border border-border overflow-hidden group/thumb flex-shrink-0"
                title={p.name}
              >
                {p.thumbnail ? (
                  <Image
                    src={p.thumbnail}
                    alt={p.name}
                    fill
                    className="object-contain p-1"
                  />
                ) : (
                  <span className="flex items-center justify-center h-full text-xs">📦</span>
                )}
                <button
                  type="button"
                  onClick={() => removeProduct(p.slug)}
                  className="absolute inset-0 bg-black/50 text-white opacity-0 group-hover/thumb:opacity-100 flex items-center justify-center transition-opacity"
                  aria-label={`Remove ${p.name}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>

          <div>
            <span className="text-xs sm:text-sm font-bold text-text-primary block">
              {selectedProducts.length}{" "}
              {selectedProducts.length === 1 ? "Product" : "Products"} Selected
            </span>
            <span className="text-2xs text-text-muted">
              {selectedProducts.length < 2
                ? "Select 1 more product to compare"
                : "Ready for side-by-side comparison (max 4)"}
            </span>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={clearAll}
            className="px-2.5 py-1.5 rounded-input text-xs font-medium text-text-muted hover:text-danger hover:bg-red-50 transition-colors inline-flex items-center gap-1"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear All</span>
          </button>

          <Button
            variant="primary"
            size="sm"
            onClick={openModal}
            disabled={selectedProducts.length < 2}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            <span>Compare Now</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
