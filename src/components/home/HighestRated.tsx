import { Star } from "lucide-react";
import HomeProductShelf from "./HomeProductShelf";

export default function HighestRated() {
  return (
    <HomeProductShelf
      apiQuery="sort=rating_desc&limit=4"
      badgeIcon={<Star className="h-3.5 w-3.5 fill-primary" />}
      badgeText="Consumer Choice"
      badgeColorClass="text-primary"
      title="Highest-Rated Products"
      subtitle="Consistently scoring 4.5 stars and above across verified buyers"
      viewAllHref="/products?sort=rating_desc"
      viewAllLabel="See top rated"
    />
  );
}
