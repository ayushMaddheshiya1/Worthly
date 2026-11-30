// scripts/seed_simple.js
// Simple seeding using the native MongoDB driver. No Mongoose models are required.
// Generates the required 15 categories (if missing) and at least 10 products per category.

const { MongoClient, ObjectId } = require('mongodb');
const { faker } = require('@faker-js/faker');
const { v4: uuidv4 } = require('uuid');

const REQUIRED_CATEGORIES = [
  'Electronics',
  'Smartphones',
  'Laptops & Computers',
  'Fashion & Clothing',
  'Footwear',
  'Beauty & Personal Care',
  'Home & Kitchen',
  'Furniture & Home Decor',
  'Sports & Fitness',
  'Grocery & Food',
  'Books & Stationery',
  'Watches & Accessories',
  'Gaming',
  'Baby & Kids Products',
  'Health & Wellness',
];

const BRAND_POOL = {
  Electronics: ['Sony','Samsung','LG','Philips','Panasonic'],
  Smartphones: ['OnePlus','Xiaomi','Realme','Apple','Google'],
  'Laptops & Computers': ['Dell','HP','Lenovo','Asus','Acer'],
  'Fashion & Clothing': ["Raymond","Peter England","Wrogn","Levi's","H&M"],
  Footwear: ['Bata','Red Tape','Nike','Adidas','Puma'],
  'Beauty & Personal Care': ['Lakmé','Lotus Herbals','Biotique','Mamaearth','The Face Shop'],
  'Home & Kitchen': ['Prestige','Tefal','Philips','Havells','Bajaj'],
  'Furniture & Home Decor': ['Godrej Interio','Urban Ladder','Ikea','Nilkamal','Damro'],
  'Sports & Fitness': ['Kettlebell','Fitkit','Decathlon','Adidas','Reebok'],
  'Grocery & Food': ['Amul','Parle','Nestlé','ITC','Britannia'],
  'Books & Stationery': ['Penguin','Oxford','Cambridge','Oxford University Press','Rupa'],
  'Watches & Accessories': ['Titan','Fastrack','Casio','Michael Kors','Fossil'],
  Gaming: ['Sony PlayStation','Microsoft Xbox','Nintendo','Logitech','Razer'],
  'Baby & Kids Products': ['Chicco','LuvLap','Mee Mee','Pampers','Himalaya'],
  'Health & Wellness': ['HealthKart','Vicks','Dabur','Himalaya','Iti'],
};

async function main() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/worthly';
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db();
  const categoriesColl = db.collection('categories');
  const brandsColl = db.collection('brands');
  const productsColl = db.collection('products');
  const reviewsColl = db.collection('reviews');

  // Ensure categories exist (create if missing)
  const categoryDocs = {};
  for (const name of REQUIRED_CATEGORIES) {
    const slug = faker.helpers.slugify(name.toLowerCase());
    let cat = await categoriesColl.findOne({ slug });
    if (!cat) {
      const res = await categoriesColl.insertOne({
        name,
        slug,
        description: `${name} category – curated collection of best items.`,
        icon: '📦',
        isActive: true,
        sortOrder: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      cat = { _id: res.insertedId, name, slug };
    }
    categoryDocs[name] = cat;
  }

  
  // Ensure a generic brand exists for categories without specific brands
  if (!brandDocs['Generic']) {
    const slug = faker.helpers.slugify('generic');
    const res = await brandsColl.findOneAndUpdate(
      { name: 'Generic' },
      { $setOnInsert: { slug, createdAt: new Date(), updatedAt: new Date() } },
      { upsert: true, returnDocument: 'after' }
    );
    brandDocs['Generic'] = res.value;
  }


  let totalProducts = 0;
  let totalReviews = 0;

  for (const catName of REQUIRED_CATEGORIES) {
    const cat = categoryDocs[catName];
    const existingCount = await productsColl.countDocuments({ category: cat._id });
    const toCreate = Math.max(0, 10 - existingCount);
    const brandsForCat = BRAND_POOL[catName] || ['Generic'];
    const products = [];
    const reviews = [];
    for (let i = 0; i < toCreate; i++) {
      const brandName = brandsForCat[Math.floor(Math.random() * brandsForCat.length)];
      const brand = brandDocs[brandName];
      const productName = `${brand.name} ${faker.commerce.productAdjective()} ${faker.commerce.product()}`;
      const slug = faker.helpers.slugify(productName.toLowerCase() + '-' + uuidv4().slice(0,6));
      const price = faker.datatype.number({ min: 500, max: 25000 });
      const discount = faker.datatype.number({ min: 5, max: 35 });
      const discounted = Math.round(price * (1 - discount/100));
      const images = [
        `https://picsum.photos/seed/${slug}/800/800`,
        `https://picsum.photos/seed/${slug}a/800/800`,
        `https://picsum.photos/seed/${slug}b/800/800`,
      ];
      const specs = {
        color: faker.helpers.arrayElement(['Red','Blue','Black','White','Grey','Green']),
        weight: `${faker.datatype.float({ min: 0.2, max: 5, fractionDigits: 1 })} kg`,
        dimensions: `${faker.datatype.number({ min: 10, max: 40 })}x${faker.datatype.number({ min: 10, max: 40 })}x${faker.datatype.number({ min: 1, max: 10 })} cm`,
        warranty: `${faker.datatype.number({ min: 6, max: 24 })} months`,
      };
      if (catName === 'Smartphones') {
        specs['Screen Size'] = `${faker.datatype.float({ min: 5, max: 6.7, fractionDigits: 1 })}\"`;
        specs['Battery'] = `${faker.datatype.number({ min: 3000, max: 5000 })} mAh`;
        specs['RAM'] = `${faker.datatype.number({ min: 4, max: 12 })} GB`;
        specs['Storage'] = `${faker.datatype.number({ min: 64, max: 256 })} GB`;
        specs['OS'] = faker.helpers.arrayElement(['Android','iOS']);
      }
      // other categories can have similar simple specs if needed

      const productId = new ObjectId();
      const prodDoc = {
        _id: productId,
        name: productName,
        slug,
        brand: brand._id,
        category: cat._id,
        description: faker.commerce.productDescription(),
        images,
        thumbnail: images[0],
        specifications: specs,
        tags: [catName, brandName],
        priceRange: { min: price, max: price, currency: 'INR' },
        ratingStats: { average: 0, totalReviews: 0, distribution: {1:0,2:0,3:0,4:0,5:0} },
        aiSummary: { summary: null, pros: [], cons: [], sentiment: null, lastGeneratedAt: null },
        isActive: true,
        isFeatured: false,
        isTrending: false,
        viewCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      products.push(prodDoc);

      // generate 3 demo reviews per product (positive, neutral, negative)
      const sentiments = ['positive','neutral','negative'];
      for (const sentiment of sentiments) {
        const rating = sentiment === 'positive' ? faker.datatype.number({ min: 4, max:5 }) : (sentiment==='neutral'? faker.datatype.number({ min:2, max:3 }) : faker.datatype.number({ min:1, max:2 }));
        const review = {
          productId,
          rating,
          title: `Demo ${sentiment.charAt(0).toUpperCase()+sentiment.slice(1)} Review`,
          body: `This is a ${sentiment} demo review for ${productName}.`,
          pros: sentiment==='positive'?['Good quality','Great value']:[],
          cons: sentiment==='negative'?['Poor performance','Bad design']:[],
          isVerifiedPurchase: true,
          sentiment,
          helpfulVotes: faker.datatype.number({ min:0, max:20 }),
          createdAt: new Date(),
        };
        reviews.push(review);
      }
    }
    if (products.length) {
      await productsColl.insertMany(products);
      totalProducts += products.length;
    }
    if (reviews.length) {
      await reviewsColl.insertMany(reviews);
      totalReviews += reviews.length;
    }
    console.log(`✅ Category '${catName}': inserted ${products.length} products and ${reviews.length} demo reviews`);
  }

  console.log('\n=== FINAL REPORT ===');
  console.log(`🟢 Total new products inserted: ${totalProducts}`);
  console.log(`🟢 Total new demo reviews inserted: ${totalReviews}`);

  await client.close();
  console.log('🔌 MongoDB connection closed. Seeding complete.');
}

main().catch(err => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
