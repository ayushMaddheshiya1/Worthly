// App-wide constants

export const APP_NAME = "Worthly";
export const APP_TAGLINE = "Is It Worth It?";
export const APP_DESCRIPTION =
  "Discover genuine product reviews, compare alternatives, and make informed purchasing decisions with AI-powered insights.";

// Official Apple newsroom image for the iPhone 16 Pro lineup.
export const IPHONE_16_PRO_MAX_IMAGE =
  "https://www.apple.com/newsroom/images/2024/09/apple-debuts-iphone-16-pro-and-iphone-16-pro-max/article/Apple-iPhone-16-Pro-finish-lineup-240909_big.jpg.large.jpg";

export const CATEGORIES = [
  {
    name: "Smartphones",
    slug: "smartphones",
    icon: "📱",
    description: "Mobile phones and accessories",
  },
  {
    name: "Laptops & Computers",
    slug: "laptops-computers",
    icon: "💻",
    description: "Laptops, desktops, and peripherals",
  },
  {
    name: "Tablets",
    slug: "tablets",
    icon: "📟",
    description: "Tablets and e-readers",
  },
  {
    name: "Electronics & Accessories",
    slug: "electronics-accessories",
    icon: "🎧",
    description: "Headphones, cameras, smart devices",
  },
  {
    name: "Fashion & Clothing",
    slug: "fashion-clothing",
    icon: "👕",
    description: "Apparel, ethnic wear, and more",
  },
  {
    name: "Footwear",
    slug: "footwear",
    icon: "👟",
    description: "Shoes, sandals, and sports footwear",
  },
  {
    name: "Home & Kitchen",
    slug: "home-kitchen",
    icon: "🏠",
    description: "Appliances, cookware, and home essentials",
  },
  {
    name: "Beauty & Personal Care",
    slug: "beauty-personal-care",
    icon: "✨",
    description: "Skincare, makeup, and wellness",
  },
  {
    name: "Toys & Gaming",
    slug: "toys-gaming",
    icon: "🎮",
    description: "Games, toys, and entertainment",
  },
  {
    name: "Grocery & Essentials",
    slug: "grocery-essentials",
    icon: "🛒",
    description: "Everyday household and grocery items",
  },
] as const;

export const SORT_OPTIONS = [
  { label: "Highest Rated", value: "rating_desc" },
  { label: "Most Reviewed", value: "reviews_desc" },
  { label: "Newest First", value: "newest" },
  { label: "Most Popular", value: "popular" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
] as const;

export const RATING_FILTER_OPTIONS = [
  { label: "4★ & Above", value: 4 },
  { label: "3★ & Above", value: 3 },
  { label: "2★ & Above", value: 2 },
  { label: "1★ & Above", value: 1 },
];

export const REVIEW_SORT_OPTIONS = [
  { label: "Most Helpful", value: "helpful_desc" },
  { label: "Newest First", value: "newest" },
  { label: "Highest Rated", value: "rating_desc" },
  { label: "Lowest Rated", value: "rating_asc" },
];

export const PRODUCTS_PER_PAGE = 24;
export const REVIEWS_PER_PAGE = 10;

export const MAX_COMPARE_PRODUCTS = 4;
export const MIN_REVIEWS_FOR_AI_SUMMARY = 5;
export const AI_SUMMARY_REVIEW_THRESHOLD = 5;

export const MERCHANT_LOGOS: Record<string, string> = {
  Amazon: "https://logo.clearbit.com/amazon.in",
  Flipkart: "https://logo.clearbit.com/flipkart.com",
  Myntra: "https://logo.clearbit.com/myntra.com",
  Meesho: "https://logo.clearbit.com/meesho.com",
  Nykaa: "https://logo.clearbit.com/nykaa.com",
  Snapdeal: "https://logo.clearbit.com/snapdeal.com",
};

export const REPORT_REASONS = [
  { value: "spam", label: "Spam or promotional content" },
  { value: "offensive", label: "Offensive or inappropriate" },
  { value: "misleading", label: "Misleading or fake review" },
  { value: "other", label: "Other" },
];

export const REVIEW_STATUS = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
} as const;

export const USER_ROLES = {
  USER: "user",
  ADMIN: "admin",
} as const;
