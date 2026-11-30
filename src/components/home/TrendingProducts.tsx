import { TrendingUp } from "lucide-react";
import HomeProductShelf from "./HomeProductShelf";

export default function TrendingProducts() {
  return (
    <HomeProductShelf
      apiQuery="trending=true&limit=4&sort=popular"
      badgeIcon={<TrendingUp className="h-3.5 w-3.5" />}
      badgeText="High Activity"
      badgeColorClass="text-warning"
      title="Trending Right Now"
      subtitle="Gaining the most reviews, comparisons, and views this week"
      viewAllHref="/products?sort=popular"
      viewAllLabel="Browse trending"
      sectionClassName="py-14 border-b border-border bg-white/60"
    />
  );
}
