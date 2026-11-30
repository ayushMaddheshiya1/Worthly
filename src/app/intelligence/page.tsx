import { Suspense } from "react";
import IntelligenceDashboardClient from "@/components/intelligence/IntelligenceDashboardClient";

export const metadata = {
  title: "Market Intelligence",
  description: "Competitive intelligence, price gap analysis, and market insights for Worthly products.",
};

export default function IntelligencePage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary" />
        </div>
      }
    >
      <IntelligenceDashboardClient />
    </Suspense>
  );
}
