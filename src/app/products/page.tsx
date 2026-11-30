import { Suspense } from "react";
import ProductsExplorer from "@/components/product/ProductsExplorer";
import { ProductGridSkeleton } from "@/components/product/ProductCardSkeleton";

export const metadata = {
  title: "Explore Products",
  description:
    "Browse and discover multi-category products with honest user reviews and AI insights.",
};

export default function ProductsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Suspense fallback={<ProductGridSkeleton count={8} />}>
        <ProductsExplorer />
      </Suspense>
    </div>
  );
}
