import { ProductCard } from "@/types/product";
import { ReviewPopulated } from "@/types/review";
import type { ObjectId } from "mongodb";

const mockId = (id: string) => id as unknown as ObjectId;

export const SAMPLE_PRODUCTS: (ProductCard & {
  description: string;
  pros: string[];
  cons: string[];
  specifications: Record<string, string>;
  images: string[];
  aiSummary: {
    summary: string;
    pros: string[];
    cons: string[];
    sentiment: "positive" | "mixed" | "negative";
  };
})[] = [
  {
    _id: "prod-1",
    name: "Apple iPhone 16 Pro Max (256GB, Desert Titanium)",
    slug: "apple-iphone-16-pro-max",
    thumbnail: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800&auto=format&fit=crop&q=80"
    ],
    brand: { name: "Apple", slug: "apple" },
    category: { name: "Smartphones", slug: "smartphones" },
    priceRange: { min: 144900, max: 154900, currency: "INR" },
    ratingStats: {
      average: 4.8,
      totalReviews: 342,
      distribution: { 5: 280, 4: 45, 3: 10, 2: 4, 1: 3 }
    },
    description: "The iPhone 16 Pro Max features a grade 5 titanium design, A18 Pro chip with hardware ray tracing, camera control button, and the longest battery life ever in an iPhone.",
    pros: ["Exceptional battery longevity (>36 hours typical)", "Class-leading 4K 120fps video capture", "ProMotion display is vibrant and bright outdoors", "A18 Pro stays cool under heavy gaming"],
    cons: ["Premium pricing in international markets", "Slow charging speed compared to Android flagships (30W max)", "Bulky in pocket"],
    specifications: {
      "Display": "6.9-inch Super Retina XDR OLED, 120Hz",
      "Processor": "Apple A18 Pro (3nm)",
      "Main Camera": "48MP Fusion + 48MP Ultra Wide + 12MP 5x Telephoto",
      "Battery": "4685 mAh with MagSafe Qi2",
      "Build": "Grade 5 Titanium + Ceramic Shield 2"
    },
    aiSummary: {
      summary: "Consensus across 340+ reviews: iPhone 16 Pro Max is overwhelmingly praised for its benchmark-setting battery life and pro-grade video recording capabilities. The new camera control key divides opinion, while thermal performance is markedly better than the 15 Pro series.",
      pros: ["Exceptional battery backup", "Stunning camera consistency", "Superb haptics & titanium build"],
      cons: ["Slow 27-30W peak wire charging", "Steep entry price"],
      sentiment: "positive"
    },
    isFeatured: true,
    isTrending: true
  },
  {
    _id: "prod-2",
    name: "Sony WH-1000XM5 Wireless Noise-Cancelling Headphones",
    slug: "sony-wh-1000xm5-headphones",
    thumbnail: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80"
    ],
    brand: { name: "Sony", slug: "sony" },
    category: { name: "Electronics & Accessories", slug: "electronics-accessories" },
    priceRange: { min: 26990, max: 29990, currency: "INR" },
    ratingStats: {
      average: 4.6,
      totalReviews: 890,
      distribution: { 5: 620, 4: 180, 3: 50, 2: 25, 1: 15 }
    },
    description: "Industry-leading noise cancellation optimized automatically based on your wearing conditions and environment, powered by 8 microphones and two processors.",
    pros: ["Top-tier active noise cancellation (ANC)", "Ultra-comfortable synthetic leather earcups", "Rich bass and EQ customization via Sony app", "Crisp call quality with beamforming mics"],
    cons: ["Headband does not fold compactly like XM4", "Case is relatively bulky for travel"],
    specifications: {
      "Driver": "30mm precision-engineered carbon fiber",
      "Battery Life": "Up to 30 hours (ANC on), 40 hours (ANC off)",
      "Bluetooth": "5.2 with LDAC, AAC, SBC",
      "Weight": "250g",
      "Microphones": "8 mics with 2 processors (V1 + QN1)"
    },
    aiSummary: {
      summary: "890+ reviewers highlight best-in-class active noise cancellation that excels on flights and commutes. Audiophiles praise the LDAC support and custom EQ, although multiple frequent travellers miss the fold-flat design of the older XM4.",
      pros: ["Top-class ANC for office and flight noise", "Clear microphone isolation for Zoom/calls", "Lightweight comfort"],
      cons: ["Does not fold into a compact pouch", "Pricey compared to predecessor"],
      sentiment: "positive"
    },
    isFeatured: true,
    isTrending: false
  },
  {
    _id: "prod-3",
    name: "MacBook Air 15-inch M3 (16GB RAM, 512GB SSD)",
    slug: "macbook-air-15-inch-m3",
    thumbnail: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80"
    ],
    brand: { name: "Apple", slug: "apple" },
    category: { name: "Laptops & Computers", slug: "laptops-computers" },
    priceRange: { min: 144900, max: 154900, currency: "INR" },
    ratingStats: {
      average: 4.9,
      totalReviews: 215,
      distribution: { 5: 195, 4: 15, 3: 4, 2: 1, 1: 0 }
    },
    description: "The 15-inch MacBook Air is impossibly thin with an expansive Liquid Retina display. Supercharged by the M3 chip with dual external display support.",
    pros: ["Completely silent fanless architecture", "Unmatched 18-hour real-world battery", "Generous 15.3-inch screen in a razor-thin chassis", "6-speaker sound system with force-cancelling woofers"],
    cons: ["Only 2 Thunderbolt ports", "SSD upgrade pricing is exorbitant"],
    specifications: {
      "Display": "15.3-inch Liquid Retina (2880x1864, 500 nits)",
      "Chip": "Apple M3 (8-core CPU, 10-core GPU)",
      "Memory": "16GB Unified Memory",
      "Storage": "512GB PCIe SSD",
      "Weight": "1.51 kg"
    },
    aiSummary: {
      summary: "Near-unanimous acclaim for balancing a spacious 15-inch display with fanless portability. Buyers recommend getting the 16GB RAM model for futureproofing multi-tab workflows and creative software.",
      pros: ["Zero fan noise ever", "Superb trackpad and keyboard", "All-day unplugged stamina"],
      cons: ["Limited port selection (MagSafe + 2x USB-C)", "Base storage upgrades are costly"],
      sentiment: "positive"
    },
    isFeatured: true,
    isTrending: true
  },
  {
    _id: "prod-4",
    name: "Samsung Galaxy S24 Ultra 5G (Titanium Gray, 512GB)",
    slug: "samsung-galaxy-s24-ultra",
    thumbnail: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&auto=format&fit=crop&q=80"
    ],
    brand: { name: "Samsung", slug: "samsung" },
    category: { name: "Smartphones", slug: "smartphones" },
    priceRange: { min: 129999, max: 139999, currency: "INR" },
    ratingStats: {
      average: 4.7,
      totalReviews: 512,
      distribution: { 5: 390, 4: 85, 3: 22, 2: 10, 1: 5 }
    },
    description: "Built with a titanium frame, integrated S Pen, anti-reflective flat display, Snapdragon 8 Gen 3 for Galaxy, and Galaxy AI suite.",
    pros: ["Anti-reflective Gorilla Armor glass is a game changer", "Built-in S Pen stylus", "7 years of guaranteed OS updates", "Versatile quad-lens camera zoom setup"],
    cons: ["Very sharp boxy corners in one-handed use", "AI photo processing can sometimes over-sharpen"],
    specifications: {
      "Display": "6.8-inch Dynamic AMOLED 2X, 120Hz, 2600 nits anti-reflective",
      "Chip": "Snapdragon 8 Gen 3 for Galaxy",
      "Cameras": "200MP Main + 50MP 5x Periscope + 10MP 3x + 12MP Ultra Wide",
      "Battery": "5000 mAh, 45W wired, 15W wireless",
      "Stylus": "Integrated Bluetooth S Pen"
    },
    aiSummary: {
      summary: "Users love the flat Gorilla Armor display for outdoor readability and glare reduction. The S-Pen remains unique in the market, though ergonomic feedback notes the sharp corners can dig into palms during long sessions.",
      pros: ["Zero glare on screen", "Excellent battery management", "7-year software commitment"],
      cons: ["Large and boxy form factor", "Shutter lag on moving subjects in low light"],
      sentiment: "positive"
    },
    isFeatured: false,
    isTrending: true
  },
  {
    _id: "prod-5",
    name: "Dyson V12 Detect Slim Total Clean Cordless Vacuum",
    slug: "dyson-v12-detect-slim-cordless-vacuum",
    thumbnail: "https://images.unsplash.com/photo-1558317374-067fb5f30001?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1558317374-067fb5f30001?w=800&auto=format&fit=crop&q=80"
    ],
    brand: { name: "Dyson", slug: "dyson" },
    category: { name: "Home & Kitchen", slug: "home-kitchen" },
    priceRange: { min: 41900, max: 49900, currency: "INR" },
    ratingStats: {
      average: 4.5,
      totalReviews: 184,
      distribution: { 5: 120, 4: 40, 3: 14, 2: 6, 1: 4 }
    },
    description: "Dyson's lightweight cordless vacuum with laser illumination that reveals invisible dust on hard floors, and piezo acoustic dust sensor.",
    pros: ["Fluffy optic green laser exposes micro-dust brilliantly", "Push-button power switch (no trigger finger fatigue)", "Remarkably lightweight at 2.2kg", "High-efficiency whole-machine filtration"],
    cons: ["Small 0.35L bin requires frequent emptying", "High power mode drains battery in ~12 mins"],
    specifications: {
      "Weight": "2.2 kg",
      "Run Time": "Up to 60 minutes (Eco mode)",
      "Bin Volume": "0.35 Liters",
      "Suction Power": "150 AW",
      "Filtration": "99.99% down to 0.3 microns"
    },
    aiSummary: {
      summary: "The green illumination laser earns widespread praise for revealing unseen pet hair and fine dust. Many users appreciate the single push-button operation versus the trigger lock on older models, though pet owners wish the bin were larger.",
      pros: ["Laser makes cleaning genuinely satisfying", "Lightweight and agile around furniture", "Easy wall mount"],
      cons: ["Small dust canister", "High price point for an appliance"],
      sentiment: "positive"
    },
    isFeatured: false,
    isTrending: true
  },
  {
    _id: "prod-6",
    name: "Sony PlayStation 5 Slim Digital / Disc Edition",
    slug: "sony-playstation-5-slim",
    thumbnail: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=800&auto=format&fit=crop&q=80"
    ],
    brand: { name: "Sony", slug: "sony" },
    category: { name: "Toys & Gaming", slug: "toys-gaming" },
    priceRange: { min: 44990, max: 54990, currency: "INR" },
    ratingStats: {
      average: 4.9,
      totalReviews: 1420,
      distribution: { 5: 1290, 4: 100, 3: 18, 2: 7, 1: 5 }
    },
    description: "The PS5 console unleashes gaming possibilities with an ultra-high-speed 1TB SSD, deeper immersion via haptic feedback, adaptive triggers, and 3D Audio.",
    pros: ["DualSense controller haptics are unmatched", "Fast load times via custom NVMe SSD", "Top-tier first-party exclusives (Spider-Man 2, God of War)", "Noticeably smaller and 1TB storage standard"],
    cons: ["Vertical stand is now sold separately", "Fans audible under extreme summer ambient temps"],
    specifications: {
      "Storage": "1TB Custom High-Speed NVMe SSD",
      "Graphics": "AMD Radeon RDNA 2-based engine with ray tracing",
      "Audio": "Tempest 3D AudioTech",
      "Resolution": "Up to 4K 120Hz, 8K support",
      "Controller": "DualSense with adaptive triggers"
    },
    aiSummary: {
      summary: "A runaway consumer favorite. Reviews rave about the DualSense controller and instantaneous loading speeds. The slim revision's extra storage (1TB vs 825GB) is well-received, though buyers dislike having to purchase the vertical stand separately.",
      pros: ["Revolutionary controller immersion", "Phenomenal exclusive game library", "Smooth 60/120fps performance"],
      cons: ["Vertical stand sold separately ($30)", "Subscriptions for online play required"],
      sentiment: "positive"
    },
    isFeatured: true,
    isTrending: false
  },
  {
    _id: "prod-7",
    name: "Apple iPad Air 11-inch M2 (128GB, Wi-Fi)",
    slug: "apple-ipad-air-11-inch-m2",
    thumbnail: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&auto=format&fit=crop&q=80"
    ],
    brand: { name: "Apple", slug: "apple" },
    category: { name: "Tablets", slug: "tablets" },
    priceRange: { min: 59900, max: 69900, currency: "INR" },
    ratingStats: {
      average: 4.7,
      totalReviews: 245,
      distribution: { 5: 190, 4: 40, 3: 10, 2: 3, 1: 2 }
    },
    description: "The 11-inch iPad Air is powered by the blazing-fast Apple M2 chip, Liquid Retina display, landscape 12MP front camera with Center Stage, and superfast Wi-Fi 6E.",
    pros: ["M2 speed handles video editing effortlessly", "Pencil Pro support with squeeze gesture", "Vibrant Liquid Retina screen"],
    cons: ["60Hz refresh rate (no ProMotion)", "Base 128GB fills fast with 4K footage"],
    specifications: {
      "Display": "11-inch Liquid Retina IPS Display (2360x1640)",
      "Processor": "Apple M2 chip with 8-core CPU, 10-core GPU",
      "Camera": "12MP Wide back camera, landscape 12MP Ultra Wide front",
      "Audio": "Landscape stereo speakers",
      "Connectivity": "Wi-Fi 6E, Bluetooth 5.3"
    },
    aiSummary: {
      summary: "Reviewers love the iPad Air M2 for being the sweet spot in power, weight, and price. While lacking ProMotion, its performance in digital drawing and media consumption is stellar.",
      pros: ["Superb M2 chip performance", "Lightweight & portable", "Apple Pencil Pro integration"],
      cons: ["60Hz display at this price tier", "Accessories increase total cost significantly"],
      sentiment: "positive"
    },
    isFeatured: true,
    isTrending: true
  },
  {
    _id: "prod-8",
    name: "Levi's Men's 511 Slim Fit Stretch Jeans",
    slug: "levis-mens-511-slim-fit-jeans",
    thumbnail: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&auto=format&fit=crop&q=80"
    ],
    brand: { name: "Levi's", slug: "levis" },
    category: { name: "Fashion & Clothing", slug: "fashion-clothing" },
    priceRange: { min: 2499, max: 3799, currency: "INR" },
    ratingStats: {
      average: 4.5,
      totalReviews: 620,
      distribution: { 5: 420, 4: 120, 3: 50, 2: 20, 1: 10 }
    },
    description: "A modern slim with room to move, the 511 Slim Fit Stretch Jeans are a classic since right now. These jeans are cut close without being too tight for everyday comfort.",
    pros: ["Comfortable stretch denim fabric", "Timeless modern cut", "Durable stitching and wash longevity"],
    cons: ["Sizing can vary slightly by wash color"],
    specifications: {
      "Material": "99% Cotton, 1% Elastane",
      "Fit": "Slim from hip to ankle",
      "Rise": "Low Rise / At Waist",
      "Closure": "Zip fly with metal shank button",
      "Care": "Machine wash cold inside out"
    },
    aiSummary: {
      summary: "A modern wardrobe staple praised by hundreds of buyers for reliable denim quality, pleasant stretch, and consistent cut.",
      pros: ["Great comfort & stretch", "Durable colorfast fabric", "Flattering silhouette"],
      cons: ["Waist sizing slight variance across finishes"],
      sentiment: "positive"
    },
    isFeatured: false,
    isTrending: true
  },
  {
    _id: "prod-9",
    name: "Nike Air Zoom Pegasus 40 Road Running Shoes",
    slug: "nike-air-zoom-pegasus-40",
    thumbnail: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80"
    ],
    brand: { name: "Nike", slug: "nike" },
    category: { name: "Footwear", slug: "footwear" },
    priceRange: { min: 9495, max: 11495, currency: "INR" },
    ratingStats: {
      average: 4.6,
      totalReviews: 810,
      distribution: { 5: 580, 4: 150, 3: 50, 2: 20, 1: 10 }
    },
    description: "A springy ride for any run, the Peg's familiar, just-for-you feel returns to help you accomplish your goals with dual Zoom Air units and React foam cushioning.",
    pros: ["Superb everyday training bounce", "Breathable engineered mesh upper", "True-to-size fit"],
    cons: ["Not the lightest race-day shoe"],
    specifications: {
      "Weight": "Approx. 288g (Men's size 9)",
      "Cushioning": "Nike React Foam with forefoot & heel Zoom Air",
      "Drop": "10mm heel-to-toe drop",
      "Terrain": "Road / Asphalt / Treadmill",
      "Upper": "Single-layer engineered mesh"
    },
    aiSummary: {
      summary: "Known as the workhorse with wings. Runners adore the Pegasus 40 for its dependable durability, comfortable lockdown, and balanced responsiveness.",
      pros: ["Reliable daily mileage shoe", "Exceptional outsole durability", "Secure midfoot band"],
      cons: ["Heavier than carbon-plated racers"],
      sentiment: "positive"
    },
    isFeatured: true,
    isTrending: false
  },
  {
    _id: "prod-10",
    name: "Philips Sonicare ProtectiveClean 6100 Electric Toothbrush",
    slug: "philips-sonicare-protectiveclean-6100",
    thumbnail: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&auto=format&fit=crop&q=80"
    ],
    brand: { name: "Philips", slug: "philips" },
    category: { name: "Beauty & Personal Care", slug: "beauty-personal-care" },
    priceRange: { min: 8999, max: 10999, currency: "INR" },
    ratingStats: {
      average: 4.8,
      totalReviews: 310,
      distribution: { 5: 260, 4: 35, 3: 10, 2: 3, 1: 2 }
    },
    description: "Gentle yet effective sonic cleaning with pressure sensor, 3 modes, and 3 intensities. Whiten teeth in just one week compared to a manual toothbrush.",
    pros: ["Noticeable dental-clean feeling", "Pressure sensor protects sensitive gums", "2-week battery life per charge"],
    cons: ["Replacement brush heads are expensive"],
    specifications: {
      "Speed": "Up to 62,000 brush movements/min",
      "Modes": "Clean, White, Gum Care (3 intensities)",
      "Battery": "Rechargeable Lithium ION (14 days)",
      "Smart Sensor": "BrushSync head replacement reminder & pressure sensor",
      "Timer": "Quadpacer and SmarTimer (2 mins)"
    },
    aiSummary: {
      summary: "Dentists and consumers praise the Sonicare 6100 for dramatic plaque removal without gum irritation.",
      pros: ["Incredible clean feel", "Built-in pressure feedback", "Long battery life"],
      cons: ["Brush head refill cost"],
      sentiment: "positive"
    },
    isFeatured: false,
    isTrending: true
  },
  {
    _id: "prod-11",
    name: "Nescafé Gold Blend Rich & Smooth Instant Coffee (200g Jar)",
    slug: "nescafe-gold-blend-coffee-200g",
    thumbnail: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80"
    ],
    brand: { name: "Nescafé", slug: "nescafe" },
    category: { name: "Grocery & Essentials", slug: "grocery-essentials" },
    priceRange: { min: 850, max: 1050, currency: "INR" },
    ratingStats: {
      average: 4.7,
      totalReviews: 480,
      distribution: { 5: 380, 4: 70, 3: 20, 2: 7, 1: 3 }
    },
    description: "Crafted with mountain-grown Arabica beans ground 10 times finer to unlock hidden aromas. A premium rich and smooth golden roast coffee experience.",
    pros: ["Rich aroma and velvety crema layer", "Noticeably smoother than standard instant blends", "Glass jar keeps freshness locked"],
    cons: ["Pricier than regular instant coffees"],
    specifications: {
      "Roast Type": "Medium Golden Roast",
      "Coffee Beans": "Blend of mountain-grown Arabica & Robusta",
      "Form": "Freeze-dried soluble coffee granules",
      "Net Weight": "200g Glass Jar",
      "Servings": "Approx. 100 cups"
    },
    aiSummary: {
      summary: "Beloved by coffee drinkers for its refined aroma and absence of bitter aftertaste compared to conventional instant jars.",
      pros: ["Smooth balanced flavor", "Great aroma upon opening", "Quick preparation"],
      cons: ["Premium price point"],
      sentiment: "positive"
    },
    isFeatured: false,
    isTrending: false
  }
];

export const SAMPLE_REVIEWS: ReviewPopulated[] = [
  {
    _id: mockId("rev-1"),
    rating: 5,
    title: "After 4 months of daily use, this actually lives up to the hype",
    body: "I was skeptical about paying this much for a phone, but the battery longevity alone changed my travel routine. I used to carry a heavy power bank everywhere in Bengaluru traffic. Now I end 14-hour workdays with 35% battery remaining. The 5x camera lens has captured some of the sharpest portraits I've ever shot on a phone.",
    pros: ["Superb 36h battery life", "5x telephoto is genuinely optical quality", "Display is super bright under direct sunlight"],
    cons: ["Slow 27W wired charging takes ~1h 45m to 100%"],
    images: [],
    helpfulVotes: 84,
    status: "approved",
    isVerifiedPurchase: true,
    sentiment: "positive",
    user: {
      _id: mockId("user-1"),
      name: "Arjun Verma",
      image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80"
    },
    product: {
      _id: mockId("prod-1"),
      name: "Apple iPhone 16 Pro Max",
      slug: "apple-iphone-16-pro-max",
      thumbnail: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=200&auto=format&fit=crop&q=80"
    },
    createdAt: new Date("2026-10-14"),
    updatedAt: new Date("2026-10-14")
  },
  {
    _id: mockId("rev-2"),
    rating: 4,
    title: "Best ANC on the market, but here is what nobody tells you about the headband",
    body: "The noise cancellation is magical. In a flight or co-working space, switching ANC on feels like placing the world on mute. Sound profile has that satisfying Sony punch. My only gripe is that it doesn't fold inwards like the XM4 did, so the travel case occupies noticeable space in my backpack.",
    pros: ["Magical ANC on flights & trains", "Comfortable for 6+ hour sessions", "Seamless dual device bluetooth switching"],
    cons: ["Case is bulky", "Touch controls can misfire in rainy weather"],
    images: [],
    helpfulVotes: 52,
    status: "approved",
    isVerifiedPurchase: true,
    sentiment: "positive",
    user: {
      _id: mockId("user-2"),
      name: "Pooja Sundaram",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80"
    },
    product: {
      _id: mockId("prod-2"),
      name: "Sony WH-1000XM5 Wireless Headphones",
      slug: "sony-wh-1000xm5-headphones",
      thumbnail: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=200&auto=format&fit=crop&q=80"
    },
    createdAt: new Date("2026-10-28"),
    updatedAt: new Date("2026-10-28")
  },
  {
    _id: mockId("rev-3"),
    rating: 5,
    title: "Silent power machine — fanless design is unmatched",
    body: "Upgraded from an Intel MacBook Pro. The silence is golden: rendering 4K footage in Final Cut Pro without a single fan whirring or the chassis scorching my lap. The 15.3-inch screen is the sweet spot between portability and real estate for dual side-by-side IDE windows.",
    pros: ["Zero noise under all workloads", "Phenomenal keyboard and trackpad", "16+ hours battery"],
    cons: ["Only 2 USB-C ports on the left side"],
    images: [],
    helpfulVotes: 37,
    status: "approved",
    isVerifiedPurchase: true,
    sentiment: "positive",
    user: {
      _id: mockId("user-3"),
      name: "Rohan Kapoor",
      image: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=80"
    },
    product: {
      _id: mockId("prod-3"),
      name: "MacBook Air 15-inch M3",
      slug: "macbook-air-15-inch-m3",
      thumbnail: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=200&auto=format&fit=crop&q=80"
    },
    createdAt: new Date("2026-11-02"),
    updatedAt: new Date("2026-11-02")
  }
];
