import { MongoClient, ServerApiVersion } from "mongodb";
import mongoose from "mongoose";

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/worthly";

// Native MongoDB Driver Configuration (Maintains compatibility with existing collections & APIs)
const options = {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
  connectTimeoutMS: 5000,
  socketTimeoutMS: 30000,
};

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
  var _mongooseCache: MongooseCache | undefined;
}

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

if (process.env.NODE_ENV === "development") {
  // In development, preserve MongoDB client across HMR module reloads
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri, options);
    global._mongoClientPromise = client.connect().catch((err) => {
      console.warn("MongoDB connection warning (Dev mode - checking connection):", err.message);
      throw err;
    });
  }
  clientPromise = global._mongoClientPromise;
} else {
  // In production, instantiate fresh client
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

export default clientPromise;

export async function getDb(dbName = "worthly") {
  try {
    const client = await clientPromise;
    return client.db(dbName);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn(`[MongoDB Warning] Could not connect to database "${dbName}": ${message}`);
    throw new Error(`Database connection failed: ${message}`);
  }
}

// ============================================================
// Mongoose Connection Management & Caching
// ============================================================
let cached = global._mongooseCache;

if (!cached) {
  cached = global._mongooseCache = { conn: null, promise: null };
}

/**
 * Connects to MongoDB using Mongoose with connection pooling and caching.
 * Prevents multiple connections during Next.js Hot Module Replacement (HMR).
 */
export async function connectToDatabase(): Promise<typeof mongoose> {
  const currentUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/worthly";

  if (cached?.conn && cached.conn.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached?.promise) {
    const opts: mongoose.ConnectOptions = {
      dbName: "worthly",
      bufferCommands: false,
      connectTimeoutMS: 5000,
      socketTimeoutMS: 30000,
    };

    cached!.promise = mongoose
      .connect(currentUri, opts)
      .then((mongooseInstance) => {
        return mongooseInstance;
      })
      .catch((err) => {
        cached!.promise = null;
        const msg = err instanceof Error ? err.message : String(err);
        console.error("[Mongoose Connection Error]:", msg);
        throw new Error(`Failed to connect to MongoDB: ${msg}`);
      });
  }

  try {
    cached!.conn = await cached!.promise;
  } catch (err) {
    cached!.promise = null;
    throw err;
  }

  return cached!.conn;
}
