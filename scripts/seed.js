// scripts/seed.js
// Simple seeding script using CommonJS require. Creates required categories and 10 sample products each.

const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');
const { v4: uuidv4 } = require('uuid');

const Product = require('../src/models/Product');
const Category = require('../src/models/Category');
const Brand = require('../src/models/Brand');
const Review = require('../src/models/Review');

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
  Electronics: ['Sony', 'Samsung', 'LG', 'Philips', 'Panasonic'],
  Smartphones: ['OnePlus', 'Xiaomi', 'Realme', 'Apple', 'Google'],
  'Laptops & Computers': ['Dell', 'HP', 'Lenovo', 'Asus', 'Acer'],
  'Fashion & Clothing': ["Raymond", "Peter England", "Wrogn", "Levi's", "H&M"],
  Footwear: ['Bata', 'Red Tape', 'Nike', 'Adidas', 'Puma'],
  'Beauty & Personal Care': ['Lakmé', 'Lotus Herbals', 'Biotique', 'Mamaearth', 'The Face Shop'],
  'Home & Kitchen': ['Prestige', 'Tefal', 'Philips', 'Havells', 'Bajaj'],
  'Furniture & Home Decor': ['Godrej Interio', 'Urban Ladder', 'Ikea', 'Nilkamal', 'Damro'],
  'Sports & Fitness': ['Kettlebell', 'Fitkit', 'Decathlon', 'Adidas', 'Reebok'],
  'Grocery & Food': ['Amul', 'Parle', 'Nestlé', 'ITC', 'Britannia'],
  'Books & Stationery': ['Penguin', 'Oxford', 'Cambridge', 'Oxford University Press', 'Rupa'],
  'Watches & Accessories': ['Titan', 'Fastrack', 'Casio', 'Michael Kors', 'Fossil'],
  Gaming: ['Sony PlayStation', 'Microsoft Xbox', 'Nintendo', 'Logitech', 'Razer'],
  'Baby & Kids Products': ['Chicco', 'LuvLap', 'Mee Mee', 'Pampers', 'Himalaya'],
  'Health & Wellness': ['HealthKart', 'Vicks', 'Dabur', 'Himalaya', 'Iti'],
};

async function main() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/worthly';
  await mongoose.connect(uri);

  // Ensure categories exist
  const catDocs = [];
  for (const name of REQUIRED_CATEGORIES) {
    const slug = faker.helpers.slugify(name.toLowerCase());
    let cat = await Category.findOne({ slug }).exec();
    if (!cat) {
      cat = await Category.create({
        name,
        slug,
        description: `${name} category – curated collection of best items.`,
        icon: '📦',
        isActive: true,
        sortOrder: 0,
      });
    }
    catDocs.push(cat);
  }

  // Ensure at least 10 products per category
  let totalInserted = 0;
  for (const cat of catDocs) {
    const existingCount = await Product.countDocuments({ category: cat._id });
    const toCreate = Math.max(0, 10 - existingCount);
    const brandNames = BRAND_POOL[cat.name] || ['Generic'];
    const brandDocs = await Promise.all(
      brandNames.map((b) => Brand.findOneAndUpdate({ name: b }, { name: b }, { upsert: true, new: true }) )
    );
    const products = [];
    for (let i = 0; i < toCreate; i++) {
      const brand = brandDocs[Math.floor(Math.random() * brandDocs.length)];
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
      // category‑specific tweaks (simplified)
      if (cat.name === 'Smartphones') {
        specs['Screen Size'] = `${faker.datatype.float({ min: 5, max: 6.7, fractionDigits: 1 })}\"`;
        specs['Battery'] = `${faker.datatype.number({ min: 3000, max: 5000 })} mAh`;
        specs['RAM'] = `${faker.datatype.number({ min: 4, max: 12 })} GB`;
        specs['Storage'] = `${faker.datatype.number({ min: 64, max: 256 })} GB`;
        specs['OS'] = faker.helpers.arrayElement(['Android','iOS']);
      }
      // ... other category tweaks omitted for brevity

      const product = new Product({
        name: productName,
        slug,
        brand: brand._id,
        category: cat._id,
        description: faker.commerce.productDescription(),
        images,
        thumbnail: images[0],
        specifications: specs,
        tags: [cat.name, brand.name],
        priceRange: { min: price, max: price, currency: 'INR' },
        ratingStats: { average: 0, totalReviews: 0, distribution: {1:0,2:0,3:0,4:0,5:0} },
        aiSummary: { summary: null, pros: [], cons: [], sentiment: null, lastGeneratedAt: null },
        isActive: true,
        isFeatured: false,
        isTrending: false,
        viewCount: 0,
      });
      products.push(product);
    }
    if (products.length) {
      await Product.insertMany(products);
      totalInserted += products.length;
      console.log(`Inserted ${products.length} products for ${cat.name}`);
    }
  }
  console.log('✅ Seeding complete. Total new products:', totalInserted);
  await mongoose.disconnect();
}

main().catch(err => { console.error('Seeding error:', err); process.exit(1); });
