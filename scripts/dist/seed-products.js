"use strict";
// scripts/seed-products.ts
/**
 * Populates the Worthly DB with at least 10 products per required category.
 * Generates demo reviews, images, pricing, discounts, specs, etc.
 *
 * Usage:  npm run seed
 */
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var mongoose_1 = require("mongoose");
var faker_1 = require("faker");
var uuid_1 = require("uuid");
var product_1 = require("@/models/product");
var category_1 = require("@/models/category");
var brand_1 = require("@/models/brand");
var Review_1 = require("@/models/Review"); // note capital R in file name
/* ----------------------------------------------------------------------- */
/* 1️⃣  Required categories (exact names you gave)                           */
/* ----------------------------------------------------------------------- */
var REQUIRED_CATEGORIES = [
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
var BRAND_POOL = {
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
function connectMongo() {
    return __awaiter(this, void 0, void 0, function () {
        var uri;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    uri = (_a = process.env.MONGODB_URI) !== null && _a !== void 0 ? _a : "mongodb://127.0.0.1:27017/worthly";
                    return [4 /*yield*/, mongoose_1.default.connect(uri)];
                case 1:
                    _b.sent();
                    return [2 /*return*/];
            }
        });
    });
}
/* ----------------------------------------------------------------------- */
/* 4️⃣  Ensure categories exist (create missing ones)                       */
/* ----------------------------------------------------------------------- */
function upsertCategories() {
    return __awaiter(this, void 0, void 0, function () {
        var created, _i, REQUIRED_CATEGORIES_1, name_1, slug, exists;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    created = [];
                    _i = 0, REQUIRED_CATEGORIES_1 = REQUIRED_CATEGORIES;
                    _a.label = 1;
                case 1:
                    if (!(_i < REQUIRED_CATEGORIES_1.length)) return [3 /*break*/, 5];
                    name_1 = REQUIRED_CATEGORIES_1[_i];
                    slug = faker_1.default.helpers.slugify(name_1.toLowerCase());
                    return [4 /*yield*/, category_1.default.findOne({ slug: slug }).exec()];
                case 2:
                    exists = _a.sent();
                    if (!!exists) return [3 /*break*/, 4];
                    return [4 /*yield*/, category_1.default.create({
                            name: name_1,
                            slug: slug,
                            description: "".concat(name_1, " category \u2013 curated collection of best items."),
                            icon: "📦",
                            isActive: true,
                            sortOrder: 0,
                        })];
                case 3:
                    _a.sent();
                    created.push(name_1);
                    _a.label = 4;
                case 4:
                    _i++;
                    return [3 /*break*/, 1];
                case 5:
                    console.log("\u2705 Categories ensured \u2013 newly created: ".concat(created.length));
                    return [2 /*return*/];
            }
        });
    });
}
/* ----------------------------------------------------------------------- */
/* 5️⃣  Helper – pick a random brand for a given category                 */
/* ----------------------------------------------------------------------- */
function randomBrandForCategory(cat) {
    var _a;
    var pool = (_a = BRAND_POOL[cat]) !== null && _a !== void 0 ? _a : ["Generic"];
    return pool[Math.floor(Math.random() * pool.length)];
}
/* ----------------------------------------------------------------------- */
/* 6️⃣  Generate a single product document (no DB write yet)                */
/* ----------------------------------------------------------------------- */
function makeProduct(catDoc, brandDoc) {
    var productName = "".concat(brandDoc.name, " ").concat(faker_1.default.commerce.productAdjective(), " ").concat(faker_1.default.commerce.product());
    var slug = faker_1.default.helpers.slugify(productName.toLowerCase() + "-" + (0, uuid_1.v4)().slice(0, 6));
    var price = faker_1.default.datatype.number({ min: 500, max: 25000 });
    var discountPerc = faker_1.default.datatype.number({ min: 5, max: 35 });
    var discountedPrice = Math.round(price * (1 - discountPerc / 100));
    var images = [
        "https://picsum.photos/seed/".concat(slug, "/800/800"),
        "https://picsum.photos/seed/".concat(slug, "a/800/800"),
        "https://picsum.photos/seed/".concat(slug, "b/800/800"),
    ];
    var thumbnail = images[0];
    var specBase = {
        color: faker_1.default.helpers.randomize(["Red", "Blue", "Black", "White", "Grey", "Green"]),
        weight: "".concat(faker_1.default.datatype.float({ min: 0.2, max: 5, precision: 0.1 }), " kg"),
        dimensions: "".concat(faker_1.default.datatype.number({ min: 10, max: 40 }), "x").concat(faker_1.default.datatype.number({
            min: 10,
            max: 40,
        }), "x").concat(faker_1.default.datatype.number({ min: 1, max: 10 }), " cm"),
        warranty: "".concat(faker_1.default.datatype.number({ min: 6, max: 24 }), " months"),
    };
    // Category‑specific tweaks
    if (catDoc.name === "Smartphones") {
        specBase["Screen Size"] = "".concat(faker_1.default.datatype.float({ min: 5, max: 6.7, precision: 0.1 }), "\"");
        specBase["Battery"] = "".concat(faker_1.default.datatype.number({ min: 3000, max: 5000 }), " mAh");
        specBase["RAM"] = "".concat(faker_1.default.datatype.number({ min: 4, max: 12 }), " GB");
        specBase["Storage"] = "".concat(faker_1.default.datatype.number({ min: 64, max: 256 }), " GB");
        specBase["OS"] = faker_1.default.helpers.randomize(["Android", "iOS"]);
    }
    else if (catDoc.name.includes("Laptop")) {
        specBase["Processor"] = faker_1.default.helpers.randomize(["Intel i5", "Intel i7", "AMD Ryzen 5", "AMD Ryzen 7"]);
        specBase["RAM"] = "".concat(faker_1.default.datatype.number({ min: 8, max: 32 }), " GB");
        specBase["Storage"] = "".concat(faker_1.default.datatype.number({ min: 256, max: 1024 }), " GB SSD");
        specBase["Screen Size"] = "".concat(faker_1.default.datatype.float({ min: 13, max: 17, precision: 0.1 }), "\"");
        specBase["OS"] = faker_1.default.helpers.randomize(["Windows 11", "macOS", "Ubuntu"]);
    }
    else if (catDoc.name.includes("Footwear")) {
        specBase["Size"] = faker_1.default.datatype.number({ min: 6, max: 12 });
        specBase["Material"] = faker_1.default.helpers.randomize(["Leather", "Synthetic", "Canvas", "Mesh"]);
    }
    else if (catDoc.name.includes("Furniture")) {
        specBase["Material"] = faker_1.default.helpers.randomize(["Wood", "MDF", "Metal", "Fabric"]);
        specBase["Dimensions"] = "".concat(faker_1.default.datatype.number({ min: 50, max: 200 }), "x").concat(faker_1.default.datatype.number({
            min: 40,
            max: 150,
        }), "x").concat(faker_1.default.datatype.number({ min: 30, max: 100 }), " cm");
    }
    else if (catDoc.name.includes("Books")) {
        specBase["Pages"] = faker_1.default.datatype.number({ min: 100, max: 800 });
        specBase["ISBN"] = faker_1.default.datatype.uuid().replace(/-/g, "").slice(0, 13);
        specBase["Language"] = "English";
    }
    else if (catDoc.name.includes("Gaming")) {
        specBase["Platform"] = faker_1.default.helpers.randomize(["PC", "PlayStation", "Xbox", "Nintendo"]);
        specBase["Genre"] = faker_1.default.helpers.randomize(["Action", "RPG", "Sports", "Adventure"]);
    }
    else if (catDoc.name.includes("Health")) {
        specBase["Quantity"] = "".concat(faker_1.default.datatype.number({ min: 30, max: 120 }), " tablets");
        specBase["Form"] = faker_1.default.helpers.randomize(["Tablet", "Capsule", "Powder"]);
    }
    var ratingStats = {
        average: 0,
        totalReviews: 0,
        distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    };
    return {
        name: productName,
        slug: slug,
        brand: brandDoc._id,
        category: catDoc._id,
        description: faker_1.default.commerce.productDescription(),
        images: images,
        thumbnail: thumbnail,
        specifications: specBase,
        tags: [catDoc.name, brandDoc.name],
        priceRange: { min: price, max: price, currency: "INR" },
        ratingStats: ratingStats,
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
function makeDemoReviews(productId) {
    var reviews = [];
    var sentiments = [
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
    for (var _i = 0, sentiments_1 = sentiments; _i < sentiments_1.length; _i++) {
        var s = sentiments_1[_i];
        reviews.push({
            product: productId,
            rating: s.rating,
            title: s.title,
            body: s.body,
            pros: s.pros,
            cons: s.cons,
            images: [],
            helpfulVotes: faker_1.default.datatype.number({ min: 0, max: 20 }),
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
function main() {
    return __awaiter(this, void 0, void 0, function () {
        var catDocs, brandDocs, _i, REQUIRED_CATEGORIES_2, cat, brandName, brand, MIN_PER_CATEGORY, totalInserted, totalReviewsInserted, _a, catDocs_1, catDoc, existingCount, toCreate, brand, _b, products, reviews, i, prod, inserted, _c, inserted_1, p, revs, finalCounts, _loop_1, _d, finalCounts_1, rec;
        var _e;
        return __generator(this, function (_f) {
            switch (_f.label) {
                case 0: return [4 /*yield*/, connectMongo()];
                case 1:
                    _f.sent();
                    console.log("🔗 Connected to MongoDB");
                    return [4 /*yield*/, upsertCategories()];
                case 2:
                    _f.sent();
                    return [4 /*yield*/, category_1.default.find({ name: { $in: REQUIRED_CATEGORIES } }).exec()];
                case 3:
                    catDocs = _f.sent();
                    brandDocs = {};
                    _i = 0, REQUIRED_CATEGORIES_2 = REQUIRED_CATEGORIES;
                    _f.label = 4;
                case 4:
                    if (!(_i < REQUIRED_CATEGORIES_2.length)) return [3 /*break*/, 9];
                    cat = REQUIRED_CATEGORIES_2[_i];
                    brandName = randomBrandForCategory(cat);
                    return [4 /*yield*/, brand_1.default.findOne({ name: brandName }).exec()];
                case 5:
                    brand = _f.sent();
                    if (!!brand) return [3 /*break*/, 7];
                    return [4 /*yield*/, brand_1.default.create({
                            name: brandName,
                            slug: faker_1.default.helpers.slugify(brandName.toLowerCase()),
                            isActive: true,
                        })];
                case 6:
                    brand = _f.sent();
                    console.log("\uD83D\uDECD\uFE0F  Created brand ".concat(brandName));
                    _f.label = 7;
                case 7:
                    brandDocs[cat] = brand;
                    _f.label = 8;
                case 8:
                    _i++;
                    return [3 /*break*/, 4];
                case 9:
                    MIN_PER_CATEGORY = 10;
                    totalInserted = 0;
                    totalReviewsInserted = 0;
                    _a = 0, catDocs_1 = catDocs;
                    _f.label = 10;
                case 10:
                    if (!(_a < catDocs_1.length)) return [3 /*break*/, 19];
                    catDoc = catDocs_1[_a];
                    return [4 /*yield*/, product_1.default.countDocuments({ category: catDoc._id }).exec()];
                case 11:
                    existingCount = _f.sent();
                    toCreate = Math.max(0, MIN_PER_CATEGORY - existingCount);
                    if (toCreate === 0) {
                        console.log("\uD83D\uDCE6 Category \"".concat(catDoc.name, "\" already has ").concat(existingCount, " products \u2013 skipping"));
                        return [3 /*break*/, 18];
                    }
                    console.log("\u2699\uFE0F  Adding ".concat(toCreate, " products to \"").concat(catDoc.name, "\""));
                    if (!((_e = brandDocs[catDoc.name]) !== null && _e !== void 0)) return [3 /*break*/, 12];
                    _b = _e;
                    return [3 /*break*/, 14];
                case 12: return [4 /*yield*/, brand_1.default.findOne({}).exec()];
                case 13:
                    _b = (_f.sent());
                    _f.label = 14;
                case 14:
                    brand = _b;
                    products = [];
                    reviews = [];
                    for (i = 0; i < toCreate; i++) {
                        prod = makeProduct(catDoc, brand);
                        products.push(prod);
                    }
                    return [4 /*yield*/, product_1.default.insertMany(products)];
                case 15:
                    inserted = _f.sent();
                    totalInserted += inserted.length;
                    for (_c = 0, inserted_1 = inserted; _c < inserted_1.length; _c++) {
                        p = inserted_1[_c];
                        revs = makeDemoReviews(p._id);
                        reviews.push.apply(reviews, revs);
                    }
                    if (!reviews.length) return [3 /*break*/, 17];
                    return [4 /*yield*/, Review_1.default.insertMany(reviews)];
                case 16:
                    _f.sent();
                    totalReviewsInserted += reviews.length;
                    _f.label = 17;
                case 17:
                    console.log("\u2705 Inserted ".concat(inserted.length, " products + ").concat(reviews.length, " demo reviews for \"").concat(catDoc.name, "\""));
                    _f.label = 18;
                case 18:
                    _a++;
                    return [3 /*break*/, 10];
                case 19: return [4 /*yield*/, product_1.default.aggregate([
                        { $group: { _id: "$category", cnt: { $sum: 1 } } },
                    ])];
                case 20:
                    finalCounts = _f.sent();
                    console.log("\n=== FINAL REPORT ===");
                    console.log("\uD83D\uDFE2 Total new products inserted: ".concat(totalInserted));
                    console.log("\uD83D\uDFE2 Total new demo reviews inserted: ".concat(totalReviewsInserted));
                    console.log("📊 Products per category:");
                    _loop_1 = function (rec) {
                        var cat = catDocs.find(function (c) { return c._id.equals(rec._id); });
                        if (cat)
                            console.log("   - ".concat(cat.name, ": ").concat(rec.cnt));
                    };
                    for (_d = 0, finalCounts_1 = finalCounts; _d < finalCounts_1.length; _d++) {
                        rec = finalCounts_1[_d];
                        _loop_1(rec);
                    }
                    return [4 /*yield*/, mongoose_1.default.disconnect()];
                case 21:
                    _f.sent();
                    console.log("🔌 Disconnected from MongoDB – seeding complete");
                    return [2 /*return*/];
            }
        });
    });
}
main().catch(function (err) {
    console.error("❌ Seeding failed:", err);
    process.exit(1);
});
