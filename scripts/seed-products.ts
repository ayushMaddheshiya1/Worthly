// scripts/seed-products.ts
/**
 * Populates the Worthly DB with at least 10 products per required category.
 * Generates demo reviews, images, pricing, discounts, specs, etc.
 *
 * Usage:  npm run seed
 */

import mongoose from "mongoose";
import { faker } from "@faker-js/faker";
import { v4 as uuidv4 } from "uuid";

const Product = require("../src/models/Product");
const Category = require("../src/models/Category");
const Brand = require("../src/models/Brand");
const Review = require("../src/models/Review"); // note capital R in file name

/* ----------------------------------------------------------------------- */
/* 1️⃣  Required categories (exact names you gave)                           */
/* ----------------------------------------------------------------------- */
const REQUIRED_CATEGORIES = [
  "Electronics",
  "Smartphones",
  "Laptops & Computers",
  "Fashion & Clothing",
  "Footwear",
  "Beauty & Personal Care",
  "Home & Kitchen",
  "Furniture & Home Decor",
  "Sports & Fitness",
  "Grocery & Food",
  "Books & Stationery",
  "Watches & Accessories",
  "Gaming",
  "Baby & Kids Products",
  "Health & Wellness",
];

/* ----------------------------------------------------------------------- */
/* 2️⃣  Helper data – some Indian‑style brands per high‑level group         */
/* ----------------------------------------------------------------------- */
const BRAND_POOL: Record<string, string[]> = {
  Electronics: ["Sony", "Samsung", "LG", "Philips", "Panasonic"],
  Smartphones: ["OnePlus", "Xiaomi", "Realme", "Apple", "Google"],
  "Laptops & Computers": ["Dell", "HP", "Lenovo", "Asus", "Acer"],
  "Fashion & Clothing": ["Raymond", "Peter England", "Wrogn", "Levi's", "H&M"],
  Footwear: ["Bata", "Red Tape", "Nike", "Adidas", "Puma"],
  "Beauty & Personal Care": ["Lakmé", "Lotus Herbals", "Biotique", "Mamaearth", "The Face Shop"],
  "Home & Kitchen": ["Prestige", "Tefal", "Philips", "Havells", "Bajaj"],
  "Furniture & Home Decor": ["Godrej Interio", "Urban Ladder", "Ikea", "Nilkamal", "Damro"],
  "Sports & Fitness": ["Kettlebell", "Fitkit", "Decathlon", "Adidas", "Reebok"],
  "Grocery & Food": ["Amul", "Parle", "Nestlé", "ITC", "Britannia"],
  "Books & Stationery": ["Penguin", "Oxford", "Cambridge", "Oxford University Press", "Rupa"],
  "Watches & Accessories": ["Titan", "Fastrack", "Casio", "Michael Kors", "Fossil"],
  Gaming: ["Sony PlayStation", "Microsoft Xbox", "Nintendo", "Logitech", "Razer"],
  "Baby & Kids Products": ["Chicco", "LuvLap", "Mee Mee", "Pampers", "Himalaya"],
  "Health & Wellness": ["HealthKart", "Vicks", "Dabur", "Himalaya", "Iti"],
};

/* ----------------------------------------------------------------------- */
/* 3️⃣  Connect to Mongo (reuse existing connection logic)                 */
/* ----------------------------------------------------------------------- */
async function connectMongo() {
  const uri = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/worthly";
  await mongoose.connect(uri);
}

/* ----------------------------------------------------------------------- */
/* 4️⃣  Ensure categories exist (create missing ones)                       */
/* ----------------------------------------------------------------------- */
async function upsertCategories() {
  const created: string[] = [];

  for (const name of REQUIRED_CATEGORIES) {
    const slug = faker.helpers.slugify(name.toLowerCase());
    const exists = await Category.findOne({ slug }).exec();
    if (!exists) {
      await Category.create({
        name,
        slug,
        description: `${name} category – curated collection of best items.`,
        icon: "📦",
        isActive: true,
        sortOrder: 0,
      });
      created.push(name);
    }
  }
  console.log(`✅ Categories ensured – newly created: ${created.length}`);
}

/* ----------------------------------------------------------------------- */
/* 5️⃣  Helper – pick a random brand for a given category                 */
/* ----------------------------------------------------------------------- */
function randomBrandForCategory(cat: string) {
  const pool = BRAND_POOL[cat] ?? ["Generic"];
  return pool[Math.floor(Math.random() * pool.length)];
}

/* ----------------------------------------------------------------------- */
/* 6️⃣  Generate a single product document (no DB write yet)                */
/* ----------------------------------------------------------------------- */
function makeProduct(catDoc: any, brandDoc: any) {
  const productName = `${brandDoc.name} ${faker.commerce.productAdjective()} ${faker.commerce.product()}`;
  const slug = faker.helpers.slugify(productName.toLowerCase() + "-" + uuidv4().slice(0, 6));

  const price = faker.number.int({ min: 500, max: 25000 });
  const discountPerc = faker.number.int({ min: 5, max: 35 });
  const discountedPrice = Math.round(price * (1 - discountPerc / 100));

  const images = [
    `https://picsum.photos/seed/${slug}/800/800`,
    `https://picsum.photos/seed/${slug}a/800/800`,
    `https://picsum.photos/seed/${slug}b/800/800`,
  ];
  const thumbnail = images[0];

  const specBase: Record<string, any> = {
    color: faker.helpers.arrayElement(["Red", "Blue", "Black", "White", "Grey", "Green"]),
    weight: `${faker.number.float({ min: 0.2, max: 5, fractionDigits: 1 })} kg`,
    dimensions: `${faker.number.int({ min: 10, max: 40 })}x${faker.number.int({
      min: 10,
      max: 40,
    })}x${faker.number.int({ min: 1, max: 10 })} cm`,
    warranty: `${faker.number.int({ min: 6, max: 24 })} months`,
  };

  // Category‑specific tweaks
  if (catDoc.name === "Smartphones") {
    specBase["Screen Size"] = `${faker.number.float({ min: 5, max: 6.7, fractionDigits: 1 })}"`;
    specBase["Battery"] = `${faker.number.int({ min: 3000, max: 5000 })} mAh`;
    specBase["RAM"] = `${faker.number.int({ min: 4, max: 12 })} GB`;
    specBase["Storage"] = `${faker.number.int({ min: 64, max: 256 })} GB`;
    specBase["OS"] = faker.helpers.arrayElement(["Android", "iOS"]);
  } else if (catDoc.name.includes("Laptop")) {
    specBase["Processor"] = faker.helpers.arrayElement(["Intel i5", "Intel i7", "AMD Ryzen 5", "AMD Ryzen 7"]);
    specBase["RAM"] = `${faker.number.int({ min: 8, max: 32 })} GB`;
    specBase["Storage"] = `${faker.number.int({ min: 256, max: 1024 })} GB SSD`;
    specBase["Screen Size"] = `${faker.number.float({ min: 13, max: 17, fractionDigits: 1 })}"`;
    specBase["OS"] = faker.helpers.arrayElement(["Windows 11", "macOS", "Ubuntu"]);
  } else if (catDoc.name.includes("Footwear")) {
    specBase["Size"] = faker.number.int({ min: 6, max: 12 });
    specBase["Material"] = faker.helpers.arrayElement(["Leather", "Synthetic", "Canvas", "Mesh"]);
  } else if (catDoc.name.includes("Furniture")) {
    specBase["Material"] = faker.helpers.arrayElement(["Wood", "MDF", "Metal", "Fabric"]);
    specBase["Dimensions"] = `${faker.number.int({ min: 50, max: 200 })}x${faker.number.int({
      min: 40,
      max: 150,
    })}x${faker.number.int({ min: 30, max: 100 })} cm`;
  } else if (catDoc.name.includes("Books")) {
    specBase["Pages"] = faker.number.int({ min: 100, max: 800 });
    specBase["ISBN"] = faker.string.uuid().replace(/-/g, "").slice(0, 13);
    specBase["Language"] = "English";
  } else if (catDoc.name.includes("Gaming")) {
    specBase["Platform"] = faker.helpers.arrayElement(["PC", "PlayStation", "Xbox", "Nintendo"]);
    specBase["Genre"] = faker.helpers.arrayElement(["Action", "RPG", "Sports", "Adventure"]);
  } else if (catDoc.name.includes("Health")) {
    specBase["Quantity"] = `${faker.number.int({ min: 30, max: 120 })} tablets`;
    specBase["Form"] = faker.helpers.arrayElement(["Tablet", "Capsule", "Powder"]);
  }

  const ratingStats = {
    average: 0,
    totalReviews: 0,
    distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  };

  return {
    name: productName,
    slug,
    brand: brandDoc._id,
    category: catDoc._id,
    description: faker.commerce.productDescription(),
    images,
    thumbnail,
    specifications: specBase,
    tags: [catDoc.name, brandDoc.name],
    priceRange: { min: price, max: price, currency: "INR" },
    ratingStats,
    aiSummary: {
      summary: null,
      pros: [],
      cons: [],
      sentiment: null,
      lastGeneratedAt: null,
    },
    isActive: true,
    isFeatured: false,
    isTrending: false,
    viewCount: 0,
  };
}

/* ----------------------------------------------------------------------- */
/* 7️⃣  Create demo reviews for a product (positive/neutral/negative)      */
/* ----------------------------------------------------------------------- */
function makeDemoReviews(productId: any) {
  const reviews = [];

  const sentiments = [
    {
      rating: 5,
      title: "Excellent!",
      body: "Totally worth the price. High quality and great performance.",
      pros: ["Great build", "Fast", "Nice design"],
      cons: [],
      verified: true,
    },
    {
      rating: 3,
      title: "Average",
      body: "Works fine but nothing outstanding. Could be better.",
      pros: ["Decent value"],
      cons: ["Average battery life", "Average camera"],
      verified: false,
    },
    {
      rating: 1,
      title: "Disappointed",
      body: "Stopped working after a week. Very poor experience.",
      pros: [],
      cons: ["Stopped working", "Bad customer service"],
      verified: true,
    },
  ];

  for (const s of sentiments) {
    reviews.push({
      product: productId,
      rating: s.rating,
      title: s.title,
      body: s.body,
      pros: s.pros,
      cons: s.cons,
      images: [],
      helpfulVotes: faker.number.int({ min: 0, max: 20 }),
      status: "approved",
      isVerifiedPurchase: s.verified,
      sentiment: s.rating >= 4 ? "positive" : s.rating === 3 ? "neutral" : "negative",
      createdAt: new Date(),
    });
  }
  return reviews;
}

/* ----------------------------------------------------------------------- */
/* 8️⃣  Main seeding routine                                               */
/* ----------------------------------------------------------------------- */
async function main() {
  await connectMongo();
  console.log("🔗 Connected to MongoDB");

  await upsertCategories();

  const catDocs = await Category.find({ name: { $in: REQUIRED_CATEGORIES } }).exec();

  // Ensure brand exists for each top‑level group
  const brandDocs: Record<string, any> = {};
  for (const cat of REQUIRED_CATEGORIES) {
    const brandName = randomBrandForCategory(cat);
    let brand = await Brand.findOne({ name: brandName }).exec();
    if (!brand) {
      brand = await Brand.create({
        name: brandName,
        slug: faker.helpers.slugify(brandName.toLowerCase()),
        isActive: true,
      });
      console.log(`🛍️  Created brand ${brandName}`);
    }
    brandDocs[cat] = brand;
  }

  const MIN_PER_CATEGORY = 10;
  let totalInserted = 0;
  let totalReviewsInserted = 0;

  for (const catDoc of catDocs) {
    const existingCount = await Product.countDocuments({ category: catDoc._id }).exec();
    const toCreate = Math.max(0, MIN_PER_CATEGORY - existingCount);
    if (toCreate === 0) {
      console.log(`📦 Category "${catDoc.name}" already has ${existingCount} products – skipping`);
      continue;
    }

    console.log(`⚙️  Adding ${toCreate} products to "${catDoc.name}"`);

    const brand = brandDocs[catDoc.name] ?? (await Brand.findOne({}).exec());
    const products: any[] = [];
    const reviews: any[] = [];

    for (let i = 0; i < toCreate; i++) {
      const prod = makeProduct(catDoc, brand);
      products.push(prod);
    }

    const inserted = await Product.insertMany(products);
    totalInserted += inserted.length;

    for (const p of inserted) {
      const revs = makeDemoReviews(p._id);
      reviews.push(...revs);
    }
    if (reviews.length) {
      await Review.insertMany(reviews);
      totalReviewsInserted += reviews.length;
    }

    console.log(`✅ Inserted ${inserted.length} products + ${reviews.length} demo reviews for "${catDoc.name}"`);
  }

  const finalCounts = await Product.aggregate([
    { $group: { _id: "$category", cnt: { $sum: 1 } } },
  ]);

  console.log("\n=== FINAL REPORT ===");
  console.log(`🟢 Total new products inserted: ${totalInserted}`);
  console.log(`🟢 Total new demo reviews inserted: ${totalReviewsInserted}`);
  console.log("📊 Products per category:");
  for (const rec of finalCounts) {
    const cat = catDocs.find((c: any) => c._id.equals(rec._id));
    if (cat) console.log(`   - ${cat.name}: ${rec.cnt}`);
  }

  await mongoose.disconnect();
  console.log("🔌 Disconnected from MongoDB – seeding complete");
}

main().catch((err) => {
  console.error("❌ Seeding failed:", err);
  process.exit(1);
});
