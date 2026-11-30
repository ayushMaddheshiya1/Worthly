import { Flame } from "lucide-react";
import HomeProductShelf from "./HomeProductShelf";

export default function FeaturedProducts() {
  return (
    <HomeProductShelf
      apiQuery="featured=true&limit=4&sort=rating_desc"
      badgeIcon={<Flame className="h-3.5 w-3.5" />}
      badgeText="Curated Selection"
      badgeColorClass="text-primary"
      title="Featured Community Reviews"
      subtitle="Products with the most comprehensive user-submitted breakdowns"
      viewAllHref="/products?featured=true"
      viewAllLabel="See all featured"
    />
  );
}
