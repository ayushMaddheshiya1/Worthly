/**
 * Gemini AI Service — Worthly
 *
 * Server-side only. NEVER import this in client components.
 * API key lives in process.env.GEMINI_API_KEY (never exposed to browser).
 *
 * Uses gemini-3.1-flash-lite with automatic fallback across available models
 * so free-tier quota/demand spikes on one model don't break search.
 */

import { GoogleGenerativeAI } from "@google/generative-ai";

const GEMINI_MODELS = [
  "gemini-3.1-flash-lite",
  "gemini-3.1-flash-lite-preview",
  "gemini-flash-lite-latest",
  "gemini-3-flash-preview",
];

/** How many in-process AI results we cache (never persisted to DB). */
const AI_CACHE = new Map<string, { data: GeminiProductAnalysis; cachedAt: number }>();
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

export interface GeminiProductAnalysis {
  productName: string;
  overview: string;
  keyFeatures: string[];
  pros: string[];
  cons: string[];
  performance: string;
  buildQuality: string;
  valueForMoney: string;
  recommendedFor: string;
  notRecommendedFor: string;
  verdict: string;
  generatedAt: string;
  disclaimer: string;
}

function getClient(): GoogleGenerativeAI {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key.trim().length < 10) {
    throw new Error("GEMINI_API_KEY is not configured. Add it to .env.local.");
  }
  return new GoogleGenerativeAI(key.trim());
}

function buildPrompt(productName: string): string {
  return `
You are a neutral, factual product analyst. Provide a structured analysis for the product: "${productName}".

STRICT RULES:
- Base your analysis only on widely known, publicly available information.
- Never invent customer testimonials, benchmark scores, or specific prices.
- If reliable information is unavailable for a field, say "Information not publicly available."
- Do NOT generate fake user reviews or fake customer names.
- Keep each field concise (2-4 sentences max), factual, and readable.

Respond ONLY with valid JSON matching this exact structure (no extra text, no markdown fences):
{
  "productName": "Exact product name",
  "overview": "Brief neutral overview of what this product is.",
  "keyFeatures": ["Feature 1", "Feature 2", "Feature 3", "Feature 4", "Feature 5"],
  "pros": ["Pro 1", "Pro 2", "Pro 3", "Pro 4"],
  "cons": ["Con 1", "Con 2", "Con 3"],
  "performance": "General performance characteristics based on known specs.",
  "buildQuality": "Materials, design, and build assessment.",
  "valueForMoney": "Whether the product offers good value at its typical price tier.",
  "recommendedFor": "Who would benefit most from this product.",
  "notRecommendedFor": "Who should consider alternatives.",
  "verdict": "One paragraph balanced final verdict."
}
`.trim();
}

function parseSafe(text: string): GeminiProductAnalysis | null {
  try {
    // Strip any accidental markdown fences
    const cleaned = text
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();
    return JSON.parse(cleaned) as GeminiProductAnalysis;
  } catch {
    return null;
  }
}

/**
 * Generate an AI product analysis for a product not in the database.
 * Results are cached in-memory for CACHE_TTL_MS milliseconds.
 */
export async function generateProductAnalysis(
  productName: string
): Promise<GeminiProductAnalysis> {
  const cacheKey = productName.toLowerCase().trim();

  // Return cached result if fresh
  const cached = AI_CACHE.get(cacheKey);
  if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    return cached.data;
  }

  const genAI = getClient();
  const prompt = buildPrompt(productName);

  let rawText: string | null = null;
  let lastError: unknown = null;

  for (const modelName of GEMINI_MODELS) {
    let timer: NodeJS.Timeout | null = null;
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 1000,
          responseMimeType: "application/json",
        },
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`Gemini API request timed out (45s) on ${modelName}.`)),
          45_000
        );
      });

      const result = await Promise.race([
        model.generateContent(prompt),
        timeoutPromise,
      ]);

      if (timer) clearTimeout(timer);
      rawText = result.response.text();
      break;
    } catch (err: unknown) {
      if (timer) clearTimeout(timer);
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      // Fall back to next model on quota, unavailable, demand, or timeout
      if (
        msg.includes("429") ||
        msg.includes("404") ||
        msg.includes("503") ||
        msg.includes("timed out") ||
        msg.toLowerCase().includes("quota") ||
        msg.toLowerCase().includes("high demand")
      ) {
        continue;
      }
      throw err;
    }
  }

  if (!rawText) {
    throw lastError instanceof Error
      ? lastError
      : new Error("Gemini AI is temporarily unavailable.");
  }

  const parsed = parseSafe(rawText);

  if (!parsed) {
    throw new Error("Gemini returned an unexpected response format. Please retry.");
  }

  const analysis: GeminiProductAnalysis = {
    ...parsed,
    productName: productName, // Always use the user's search query as the name
    generatedAt: new Date().toISOString(),
    disclaimer:
      "This is an AI-generated analysis based on publicly available information. It is NOT a verified customer review. Always verify specs and pricing before purchasing.",
  };

  AI_CACHE.set(cacheKey, { data: analysis, cachedAt: Date.now() });
  return analysis;
}

/* ==========================================================================
   PRODUCT COMPARISON & REVIEW INTELLIGENCE
   ========================================================================== */

export interface ProductReviewExcerpt {
  rating: number;
  title: string;
  body: string;
  pros?: string[];
  cons?: string[];
  sentiment?: string | null;
  isVerifiedPurchase?: boolean;
}

export interface ProductComparisonInput {
  _id: string;
  name: string;
  slug: string;
  brand: string;
  category: string;
  price?: { min: number | null; max: number | null; currency: string };
  ratingStats: {
    average: number;
    totalReviews: number;
    distribution: Record<number, number>;
  };
  specifications: Record<string, string | number | boolean>;
  reviews: ProductReviewExcerpt[];
}

export interface ProductAIReviewAnalysis {
  productId: string;
  productName: string;
  overallVerdict: string;
  whatCustomersLove: string[];
  whatCustomersDislike: string[];
  aiPros: string[];
  aiCons: string[];
  sentimentBreakdown: {
    positive: number; // percentage (0 - 100)
    neutral: number;
    negative: number;
  };
  analyzedReviewsCount: number;
  hasSufficientReviews: boolean;
}

export interface ComparisonVerdictSummary {
  betterFeedbackProduct: {
    productName: string;
    reason: string;
  };
  fewerComplaintsProduct: {
    productName: string;
    reason: string;
  };
  betterValueProduct: {
    productName: string;
    reason: string;
  };
  userFit: {
    productName: string;
    bestFor: string;
  }[];
  verdictSummary: string;
  finalRecommendation: {
    winnerProductName: string;
    badge: string; // e.g. "Best Overall Choice", "Best Value Pick", "Top Performance"
    rationale: string;
  };
}

export interface ComparisonIntelligenceResult {
  perProductAnalysis: Record<string, ProductAIReviewAnalysis>;
  comparisonVerdict: ComparisonVerdictSummary;
  generatedAt: string;
  disclaimer: string;
}

const COMPARISON_CACHE = new Map<string, { data: ComparisonIntelligenceResult; cachedAt: number }>();

function buildComparisonPrompt(products: ProductComparisonInput[]): string {
  const productsSummary = products.map((p, idx) => {
    const reviewsFormatted = p.reviews.slice(0, 10).map((r, rIdx) => 
      `  [Review ${rIdx + 1}] (${r.rating}★, Verified: ${r.isVerifiedPurchase ? "Yes" : "No"}) "${r.title}": ${r.body} ${r.pros?.length ? "Pros: " + r.pros.join(", ") : ""} ${r.cons?.length ? "Cons: " + r.cons.join(", ") : ""}`
    ).join("\n");

    const specsFormatted = Object.entries(p.specifications || {})
      .slice(0, 8)
      .map(([k, v]) => `${k}: ${v}`)
      .join("; ");

    return `
PRODUCT ${idx + 1}:
ID: "${p._id}"
Name: "${p.name}"
Brand: "${p.brand}"
Category: "${p.category}"
Price: ${p.price?.min ? `${p.price.currency} ${p.price.min}` : "Price unavailable"}
Rating Stats: Average ${p.ratingStats.average}★ across ${p.ratingStats.totalReviews} total ratings (Dist: 5★=${p.ratingStats.distribution[5] || 0}, 4★=${p.ratingStats.distribution[4] || 0}, 3★=${p.ratingStats.distribution[3] || 0}, 2★=${p.ratingStats.distribution[2] || 0}, 1★=${p.ratingStats.distribution[1] || 0})
Key Specs: ${specsFormatted || "None specified"}
Customer Reviews in Database (${p.reviews.length} available):
${reviewsFormatted || "  (No customer review texts submitted yet in database)"}
`;
  }).join("\n---\n");

  return `
You are a Senior Product Intelligence Analyst at Worthly. Analyze and compare the following ${products.length} products head-to-head based on actual customer feedback and specs.

${productsSummary}

STRICT EVALUATION RULES:
1. Ground your analysis strictly on the provided customer reviews and product specifications.
2. NEVER invent fake customer names, fake quotes, or pretend there are reviews if a product has 0 reviews.
3. If a product has 0 or 1 review, set "hasSufficientReviews": false, and base its points on baseline specs while stating "Based on technical specifications; limited community reviews yet."
4. Never pick a winner solely based on star ratings. Carefully evaluate review volume, customer sentiment trends, common complaints, value for money, and reliability.
5. In sentimentBreakdown, provide integer percentages for positive, neutral, negative that sum to 100.
6. Return ONLY valid, parseable JSON matching the exact schema below.

JSON RESPONSE SCHEMA:
{
  "perProductAnalysis": {
    "<productId>": {
      "productId": "<productId>",
      "productName": "<productName>",
      "overallVerdict": "2-3 sentences concise summary of customer consensus",
      "whatCustomersLove": ["Feature/aspect 1", "Feature/aspect 2", "Feature/aspect 3"],
      "whatCustomersDislike": ["Complaint/drawback 1", "Complaint/drawback 2"],
      "aiPros": ["Pro 1", "Pro 2", "Pro 3"],
      "aiCons": ["Cons 1", "Cons 2"],
      "sentimentBreakdown": {
        "positive": 75,
        "neutral": 15,
        "negative": 10
      },
      "analyzedReviewsCount": <number of reviews provided>,
      "hasSufficientReviews": <true or false>
    }
  },
  "comparisonVerdict": {
    "betterFeedbackProduct": {
      "productName": "<productName with highest authentic satisfaction>",
      "reason": "1-2 sentences explaining why customer feedback is stronger"
    },
    "fewerComplaintsProduct": {
      "productName": "<productName with fewest reported issues>",
      "reason": "1-2 sentences explaining the lower defect/complaint rate"
    },
    "betterValueProduct": {
      "productName": "<productName offering superior price-to-performance>",
      "reason": "1-2 sentences on value proposition"
    },
    "userFit": [
      {
        "productName": "<productName>",
        "bestFor": "Specific user type and use case (e.g. creative professionals needing silent operation)"
      }
    ],
    "verdictSummary": "A balanced 2-3 paragraph head-to-head verdict explaining real differences.",
    "finalRecommendation": {
      "winnerProductName": "<productName recommended as top pick>",
      "badge": "e.g. Best Overall Pick | Best Value | Top Performance",
      "rationale": "Clear, objective explanation of why this product edges out the competition."
    }
  }
}
`.trim();
}

/**
 * Generate deep AI comparison and review intelligence for 2-4 products.
 * Uses cached results if products and review volumes have not changed.
 */
export async function generateComparisonIntelligence(
  products: ProductComparisonInput[]
): Promise<ComparisonIntelligenceResult> {
  if (!products || products.length < 2) {
    throw new Error("At least 2 products are required for comparison intelligence.");
  }

  // Create composite cache key using product IDs + total review count
  const cacheKey = "compare:" + products
    .map((p) => `${p._id}:${p.reviews.length}:${p.ratingStats.totalReviews}`)
    .sort()
    .join("|");

  const cached = COMPARISON_CACHE.get(cacheKey);
  if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    return cached.data;
  }

  const genAI = getClient();
  const prompt = buildComparisonPrompt(products);

  let rawText: string | null = null;
  let lastError: unknown = null;

  for (const modelName of GEMINI_MODELS) {
    let timer: NodeJS.Timeout | null = null;
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 2500,
          responseMimeType: "application/json",
        },
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`Comparison intelligence timed out on ${modelName}.`)),
          45_000
        );
      });

      const result = await Promise.race([
        model.generateContent(prompt),
        timeoutPromise,
      ]);

      if (timer) clearTimeout(timer);
      rawText = result.response.text();
      break;
    } catch (err: unknown) {
      if (timer) clearTimeout(timer);
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.includes("429") ||
        msg.includes("404") ||
        msg.includes("503") ||
        msg.includes("timed out") ||
        msg.toLowerCase().includes("quota") ||
        msg.toLowerCase().includes("high demand")
      ) {
        continue;
      }
      throw err;
    }
  }

  if (!rawText) {
    throw lastError instanceof Error
      ? lastError
      : new Error("AI Comparison service is temporarily unavailable.");
  }

  let parsed: {
    perProductAnalysis?: Record<string, ProductAIReviewAnalysis>;
    comparisonVerdict?: ComparisonVerdictSummary;
  } | null = null;

  try {
    const cleaned = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();
    parsed = JSON.parse(cleaned);
  } catch {
    parsed = null;
  }

  if (!parsed || !parsed.perProductAnalysis || !parsed.comparisonVerdict) {
    throw new Error("AI returned an incomplete comparison schema. Please retry.");
  }

  const result: ComparisonIntelligenceResult = {
    perProductAnalysis: parsed.perProductAnalysis,
    comparisonVerdict: parsed.comparisonVerdict,
    generatedAt: new Date().toISOString(),
    disclaimer:
      "Worthly AI Comparison Intelligence is generated from authentic community reviews and verified technical specifications. No synthetic ratings or reviews were created.",
  };

  COMPARISON_CACHE.set(cacheKey, { data: result, cachedAt: Date.now() });
  return result;
}

/* ==========================================================================
   COMPARISON Q&A (Interactive Questions inside Compare & Share Modal)
   ========================================================================== */

export async function answerComparisonQuestion(
  products: ProductComparisonInput[],
  question: string
): Promise<string> {
  const genAI = getClient();

  const context = products
    .map((p, idx) => {
      const specs = Object.entries(p.specifications || {})
        .slice(0, 10)
        .map(([k, v]) => `${k}: ${v}`)
        .join("; ");
      const reviews = p.reviews
        .slice(0, 6)
        .map((r) => `(${r.rating}★) "${r.title}": ${r.body}`)
        .join(" | ");
      return `Product ${idx + 1}: ${p.name} (${p.brand}), Price: ${
        p.price?.min ? `${p.price.currency} ${p.price.min}` : "N/A"
      }, Rating: ${p.ratingStats.average}★ (${p.ratingStats.totalReviews} reviews). Specs: ${
        specs || "N/A"
      }. Customer Reviews: ${reviews || "No customer reviews available yet."}`;
    })
    .join("\n\n");

  const prompt = `
You are Worthly AI, an objective product comparison assistant.
Here are the compared products and their real data from Worthly's database:

${context}

User Question: "${question}"

RULES:
- Answer concisely in 2–4 sentences grounded strictly in the provided specifications, prices, ratings, and real customer reviews.
- Never invent specifications, prices, or fake customer reviews.
- If review data is missing for a product, clearly mention that.
`.trim();

  for (const modelName of GEMINI_MODELS) {
    let timer: NodeJS.Timeout | null = null;
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: { temperature: 0.3, maxOutputTokens: 450 },
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`Comparison Q&A timed out on ${modelName}.`)),
          30_000
        );
      });

      const result = await Promise.race([
        model.generateContent(prompt),
        timeoutPromise,
      ]);
      if (timer) clearTimeout(timer);
      return result.response.text().trim();
    } catch (err: unknown) {
      if (timer) clearTimeout(timer);
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.includes("429") ||
        msg.includes("404") ||
        msg.includes("503") ||
        msg.includes("timed out") ||
        msg.toLowerCase().includes("quota") ||
        msg.toLowerCase().includes("high demand")
      ) {
        continue;
      }
      throw err;
    }
  }

  throw new Error("Worthly AI is temporarily unavailable. Please try again.");
}

/* ==========================================================================
   WORTHLY AI ASSISTANT (ON-DEMAND CONVERSATIONAL CHATBOT)
   ========================================================================== */

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface RecommendedProductDTO {
  _id: string;
  name: string;
  slug: string;
  thumbnail: string;
  price: number | null;
  currency: string;
  rating: number;
}

export interface ProductChatInput {
  product: ProductComparisonInput;
  relatedProducts: RecommendedProductDTO[];
  message: string;
  history: ChatTurn[];
}

export async function generateProductChatReply(
  input: ProductChatInput
): Promise<{ reply: string; recommendedProducts: RecommendedProductDTO[] }> {
  const genAI = getClient();
  const { product, relatedProducts, message, history } = input;

  const specs = Object.entries(product.specifications || {})
    .slice(0, 12)
    .map(([k, v]) => `${k}: ${v}`)
    .join("; ");

  const reviewsText =
    product.reviews.length > 0
      ? product.reviews
          .slice(0, 12)
          .map(
            (r, i) =>
              `[Review ${i + 1}] (${r.rating}★, Verified: ${
                r.isVerifiedPurchase ? "Yes" : "No"
              }) "${r.title}": ${r.body}${
                r.pros?.length ? ` | Pros: ${r.pros.join(", ")}` : ""
              }${r.cons?.length ? ` | Cons: ${r.cons.join(", ")}` : ""}`
          )
          .join("\n")
      : "No customer reviews have been submitted for this product in the database yet.";

  const relatedText =
    relatedProducts.length > 0
      ? relatedProducts
          .map(
            (rp, i) =>
              `${i + 1}. ${rp.name} (slug: ${rp.slug}, ${rp.rating.toFixed(
                1
              )}★, ${
                rp.price !== null ? `${rp.currency} ${rp.price}` : "Price N/A"
              })`
          )
          .join("\n")
      : "No other catalog products available.";

  const historyText =
    history.length > 0
      ? history
          .slice(-8)
          .map((t) => `${t.role === "user" ? "User" : "Worthly AI"}: ${t.content}`)
          .join("\n")
      : "No prior messages in this conversation.";

  const prompt = `
You are Worthly AI, a helpful, honest, and concise shopping assistant for Worthly.

CURRENT PRODUCT CONTEXT:
- Name: ${product.name}
- Brand: ${product.brand}
- Category: ${product.category}
- Price: ${product.price?.min ? `${product.price.currency} ${product.price.min}` : "Not specified"}
- Average Rating: ${product.ratingStats.average}★ across ${product.ratingStats.totalReviews} ratings
- Specifications: ${specs || "Not specified"}

ACTUAL CUSTOMER REVIEWS IN WORTHLY DATABASE (${product.reviews.length} available):
${reviewsText}

COMPLEMENTARY / ALTERNATIVE PRODUCTS IN WORTHLY DATABASE:
${relatedText}

RECENT CONVERSATION HISTORY:
${historyText}

CURRENT USER QUESTION:
"${message}"

STRICT INSTRUCTIONS:
1. Answer ONLY using the real product specifications, ratings, and actual customer reviews above.
2. NEVER invent fake customer names, fake reviews, or unverified specs. If there are 0 reviews, state clearly that no customer reviews are in the database yet and answer using verified specifications.
3. If the user asks for a full review summary, structure your reply clearly with: Overall Summary, Pros & Cons (with mention counts if supported), Sentiment, Quality, and Value for Money.
4. Only set "includeProductSlugs" when the user asks for recommendations, alternatives, or complementary products—and ONLY pick slugs from the COMPLEMENTARY / ALTERNATIVE PRODUCTS list above.
5. Respond ONLY with valid JSON:
{
  "reply": "Your clear, conversational, well-formatted response.",
  "includeProductSlugs": ["optional-slug-from-list"]
}
`.trim();

  for (const modelName of GEMINI_MODELS) {
    let timer: NodeJS.Timeout | null = null;
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 900,
          responseMimeType: "application/json",
        },
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`Worthly AI chat timed out on ${modelName}.`)),
          35_000
        );
      });

      const result = await Promise.race([
        model.generateContent(prompt),
        timeoutPromise,
      ]);

      if (timer) clearTimeout(timer);
      const raw = result.response.text().trim();
      const cleaned = raw
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```\s*$/i, "")
        .trim();
      const parsed = JSON.parse(cleaned) as {
        reply?: string;
        includeProductSlugs?: string[];
      };

      const slugSet = new Set(parsed.includeProductSlugs || []);
      const recommendedProducts = relatedProducts.filter((rp) => slugSet.has(rp.slug));

      return {
        reply:
          parsed.reply ||
          "I couldn't formulate a response for that question. Please try rephrasing.",
        recommendedProducts,
      };
    } catch (err: unknown) {
      if (timer) clearTimeout(timer);
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.includes("429") ||
        msg.includes("404") ||
        msg.includes("503") ||
        msg.includes("timed out") ||
        msg.toLowerCase().includes("quota") ||
        msg.toLowerCase().includes("high demand")
      ) {
        continue;
      }
      throw err;
    }
  }

  throw new Error("Worthly AI is temporarily unavailable. Please try again.");
}

/* ==========================================================================
   MARKET INTELLIGENCE AI INSIGHT
   ========================================================================== */

export interface MarketDataInput {
  productName: string;
  yourPrice: number | null;
  currency: string;
  rating: number;
  totalReviews: number;
  competitorPrices: { name: string; price: number }[];
  recentChanges: {
    competitor: string;
    type: string;
    oldPrice: number | null;
    newPrice: number | null;
    percentChange: number | null;
  }[];
}

export interface MarketInsightResult {
  summary: string;
  pricingStrategy: string;
  competitivePosition: string;
  recommendations: string[];
  marketTrend: "rising" | "falling" | "stable";
  riskLevel: "low" | "medium" | "high";
}

const MARKET_INSIGHT_CACHE = new Map<string, { data: MarketInsightResult; cachedAt: number }>();

export async function generateMarketInsight(
  data: MarketDataInput
): Promise<MarketInsightResult> {
  const cacheKey = `market:${data.productName}:${data.competitorPrices.length}`;
  const cached = MARKET_INSIGHT_CACHE.get(cacheKey);
  if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    return cached.data;
  }

  const genAI = getClient();

  const competitorInfo = data.competitorPrices
    .map((c) => `${c.name}: ${data.currency} ${c.price.toLocaleString("en-IN")}`)
    .join("\n");

  const changesInfo = data.recentChanges
    .map(
      (c) =>
        `${c.competitor}: ${c.type} ${c.oldPrice ? `from ${c.oldPrice}` : ""} ${c.newPrice ? `to ${c.newPrice}` : ""} (${c.percentChange ?? 0}%)`
    )
    .join("\n");

  const prompt = `
You are a Market Intelligence Analyst for Worthly. Analyze the competitive pricing landscape for this product.

PRODUCT: "${data.productName}"
YOUR PRICE: ${data.yourPrice ? `${data.currency} ${data.yourPrice.toLocaleString("en-IN")}` : "Not set"}
RATING: ${data.rating}★ (${data.totalReviews} reviews)

COMPETITOR PRICES:
${competitorInfo || "No competitor data available"}

RECENT PRICE CHANGES:
${changesInfo || "No recent changes"}

Respond ONLY with valid JSON:
{
  "summary": "2-3 sentence executive summary of the market positioning",
  "pricingStrategy": "1-2 sentences on pricing strategy recommendation",
  "competitivePosition": "1-2 sentences on where this product stands",
  "recommendations": ["Action 1", "Action 2", "Action 3"],
  "marketTrend": "rising|falling|stable",
  "riskLevel": "low|medium|high"
}
`.trim();

  for (const modelName of GEMINI_MODELS) {
    let timer: NodeJS.Timeout | null = null;
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 600,
          responseMimeType: "application/json",
        },
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`Market insight timed out on ${modelName}.`)),
          35_000
        );
      });

      const result = await Promise.race([
        model.generateContent(prompt),
        timeoutPromise,
      ]);

      if (timer) clearTimeout(timer);
      const raw = result.response.text().trim();
      const cleaned = raw
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```\s*$/i, "")
        .trim();
      const parsed = JSON.parse(cleaned) as MarketInsightResult;

      MARKET_INSIGHT_CACHE.set(cacheKey, { data: parsed, cachedAt: Date.now() });
      return parsed;
    } catch (err: unknown) {
      if (timer) clearTimeout(timer);
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.includes("429") ||
        msg.includes("404") ||
        msg.includes("503") ||
        msg.includes("timed out") ||
        msg.toLowerCase().includes("quota") ||
        msg.toLowerCase().includes("high demand")
      ) {
        continue;
      }
      throw err;
    }
  }

  throw new Error("Worthly AI Market Intelligence is temporarily unavailable.");
}

