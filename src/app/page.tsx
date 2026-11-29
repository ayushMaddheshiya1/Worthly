import CinematicIntro from "@/components/home/CinematicIntro";
import HeroSection from "@/components/home/HeroSection";
import PopularCategories from "@/components/home/PopularCategories";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import TrendingProducts from "@/components/home/TrendingProducts";
import AIFeatureBanner from "@/components/home/AIFeatureBanner";
import HighestRated from "@/components/home/HighestRated";
import RecentReviews from "@/components/home/RecentReviews";

export default function HomePage() {
  return (
    <div>
      {/* Continuous Live Cinematic Showcase running right below Navbar */}
      <CinematicIntro />

      {/* Main Content shifted directly below the animation */}
      <HeroSection />
      <PopularCategories />
      <FeaturedProducts />
      <TrendingProducts />
      <AIFeatureBanner />
      <HighestRated />
      <RecentReviews />
    </div>
  );
}
