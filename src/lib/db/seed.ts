import { ObjectId } from "mongodb";
import {
  getUsersCollection,
  getCategoriesCollection,
  getProductsCollection,
  getReviewsCollection,
  getBrandsCollection,
  ensureDatabaseIndexes,
} from "./collections";
import { hashPassword } from "../auth/password";
import { CATEGORIES } from "../constants";
import { SAMPLE_PRODUCTS, SAMPLE_REVIEWS } from "../sample-data";

export async function runDatabaseSeed() {
  console.log("Starting Worthly database seed...");

  // 1. Ensure indexes
  await ensureDatabaseIndexes();

  // 2. Seed Default Admin User
  const users = await getUsersCollection();
  const adminEmail = "admin@worthly.com";
  const existingAdmin = await users.findOne({ email: adminEmail });

  if (!existingAdmin) {
    const adminPasswordHash = await hashPassword("Admin@1234");
    await users.insertOne({
      name: "Worthly Admin",
      email: adminEmail,
      passwordHash: adminPasswordHash,
      role: "admin",
      adminRole: "super_admin",
      isAdminActive: true,
      lastAdminLogin: null,
      isEmailVerified: true,
      provider: "credentials",
      image: null,
      bio: "Chief Editor and System Administrator at Worthly.",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log("✓ Default Admin seeded: admin@worthly.com / Admin@1234");
  } else {
    if (!existingAdmin.adminRole) {
      await users.updateOne(
        { _id: existingAdmin._id },
        {
          $set: {
            adminRole: "super_admin",
            isAdminActive: true,
            updatedAt: new Date(),
          },
        }
      );
    }
    console.log("✓ Admin account already exists.");
  }

  // 3. Seed Categories
  const categories = await getCategoriesCollection();
  for (const cat of CATEGORIES) {
    await categories.updateOne(
      { slug: cat.slug },
      {
        $set: {
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          icon: cat.icon,
          image: null,
          parentId: null,
          isActive: true,
          sortOrder: 1,
          updatedAt: new Date(),
        },
        $setOnInsert: {
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );
  }
  console.log(`✓ Seeded ${CATEGORIES.length} categories.`);

  // 4. Seed Brands & Products
  const brands = await getBrandsCollection();
  const products = await getProductsCollection();

  for (const prod of SAMPLE_PRODUCTS) {
    // Upsert brand
    const brandDoc = await brands.findOneAndUpdate(
      { slug: prod.brand.slug },
      {
        $set: {
          name: prod.brand.name,
          slug: prod.brand.slug,
          website: null,
          logo: null,
          updatedAt: new Date(),
        },
        $setOnInsert: { createdAt: new Date() },
      },
      { upsert: true, returnDocument: "after" }
    );

    const categoryDoc = await categories.findOne({ slug: prod.category.slug });

    const brandId = brandDoc?._id || new ObjectId();
    const categoryId = categoryDoc?._id || new ObjectId();

    // Upsert product
    await products.updateOne(
      { slug: prod.slug },
      {
        $set: {
          name: prod.name,
          slug: prod.slug,
          brand: brandId,
          category: categoryId,
          description: prod.description,
          thumbnail: prod.thumbnail,
          images: prod.images,
          specifications: prod.specifications,
          tags: [prod.category.name, prod.brand.name],
          priceRange: prod.priceRange,
          ratingStats: prod.ratingStats,
          aiSummary: {
            summary: prod.aiSummary.summary,
            pros: prod.aiSummary.pros,
            cons: prod.aiSummary.cons,
            sentiment: prod.aiSummary.sentiment,
            lastGeneratedAt: new Date(),
          },
          isActive: true,
          isFeatured: true,
          isTrending: true,
          viewCount: 1250,
          updatedAt: new Date(),
        },
        $setOnInsert: {
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );
  }
  console.log(`✓ Seeded ${SAMPLE_PRODUCTS.length} sample products.`);

  // 5. Seed Reviews
  const reviews = await getReviewsCollection();
  const adminUser = await users.findOne({ email: adminEmail });
  const sampleProduct = await products.findOne({ slug: SAMPLE_PRODUCTS[0].slug });

  if (adminUser && sampleProduct) {
    for (const rev of SAMPLE_REVIEWS) {
      await reviews.updateOne(
        {
          title: rev.title,
          product: sampleProduct._id,
        },
        {
          $set: {
            product: sampleProduct._id,
            user: adminUser._id,
            rating: rev.rating,
            title: rev.title,
            body: rev.body,
            pros: rev.pros,
            cons: rev.cons,
            images: [],
            helpfulVotes: rev.helpfulVotes,
            status: "approved",
            isVerifiedPurchase: rev.isVerifiedPurchase,
            sentiment: rev.sentiment,
            updatedAt: new Date(),
          },
          $setOnInsert: {
            createdAt: new Date(),
          },
        },
        { upsert: true }
      );
    }
    console.log(`✓ Seeded ${SAMPLE_REVIEWS.length} sample reviews.`);
  }

  return { success: true, message: "Database successfully seeded" };
}
