import { Suspense } from "react";
import CompareClient from "@/components/product/CompareClient";
import { ProductGridSkeleton } from "@/components/product/ProductCardSkeleton";

export const metadata = {
  title: "Compare Products Side-by-Side",
  description:
    "Compare technical specs, community ratings, price differences, and AI-driven pros/cons.",
};

export default function ComparePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Suspense
        fallback={
          <ProductGridSkeleton count={2} columnsClass="grid-cols-1 sm:grid-cols-2 gap-6" />
        }
      >
        <CompareClient />
      </Suspense>
    </div>
  );
}
