import { Suspense } from "react";
import SearchResultsClient from "@/components/search/SearchResultsClient";
import { ProductGridSkeleton } from "@/components/product/ProductCardSkeleton";

export const metadata = {
  title: "Search Products",
  description:
    "Search across consumer electronics, home appliances, smartphones, and more on Worthly.",
};

export default function SearchPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Suspense fallback={<ProductGridSkeleton count={4} />}>
        <SearchResultsClient />
      </Suspense>
    </div>
  );
}
