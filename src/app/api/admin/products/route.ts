import { NextResponse, NextRequest } from "next/server";
import { getDb } from "@/lib/db/client";
import { ObjectId } from "mongodb";

export async function GET(request: NextRequest) {
  const db = await getDb();
  const { searchParams } = request.nextUrl;
  const search = searchParams.get("search")?.trim() ?? "";
  const status = searchParams.get("status"); // optional status filter (e.g., active, draft, archived)
  const page = parseInt(searchParams.get("page") ?? "1", 10);
  const limit = parseInt(searchParams.get("limit") ?? "20", 10);
  const sortField = searchParams.get("sort") ?? "createdAt";
  const sortDir = searchParams.get("dir") === "desc" ? -1 : 1;

  const query: any = {};
  if (search) {
    // simple case‑insensitive name search
    query.name = { $regex: new RegExp(search, "i") };
  }
  if (status) {
    query.status = status;
  }

  const total = await db.collection("products").countDocuments(query);
  const products = await db
    .collection("products")
    .find(query)
    .sort({ [sortField]: sortDir })
    .skip((page - 1) * limit)
    .limit(limit)
    .toArray();

  return NextResponse.json({ total, page, limit, products });
}

export async function POST(request: Request) {
  const db = await getDb();
  const data = await request.json();
  const result = await db.collection("products").insertOne({
    name: data.name,
    description: data.description,
    price: data.price,
    categoryId: data.categoryId ? new ObjectId(data.categoryId) : null,
    brandId: data.brandId ? new ObjectId(data.brandId) : null,
    status: data.status ?? "active", // active | draft | archived
    images: data.images || [],
    featured: !!data.featured,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  return NextResponse.json({ insertedId: result.insertedId });
}

export async function PUT(request: Request) {
  const db = await getDb();
  const { id, ...updates } = await request.json();
  const updateDoc: any = { $set: { updatedAt: new Date() } };
  if (updates.name !== undefined) updateDoc.$set.name = updates.name;
  if (updates.description !== undefined) updateDoc.$set.description = updates.description;
  if (updates.price !== undefined) updateDoc.$set.price = updates.price;
  if (updates.categoryId !== undefined) updateDoc.$set.categoryId = new ObjectId(updates.categoryId);
  if (updates.brandId !== undefined) updateDoc.$set.brandId = new ObjectId(updates.brandId);
  if (updates.status !== undefined) updateDoc.$set.status = updates.status;
  if (updates.images !== undefined) updateDoc.$set.images = updates.images;
  if (updates.featured !== undefined) updateDoc.$set.featured = updates.featured;

  await db.collection("products").updateOne({ _id: new ObjectId(id) }, updateDoc);
  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  const db = await getDb();
  const payload = await request.json();
  // Accept { id: string } for single delete or { ids: string[] } for bulk delete
  if (payload.ids && Array.isArray(payload.ids)) {
    const objectIds = payload.ids.map((i: string) => new ObjectId(i));
    await db.collection("products").deleteMany({ _id: { $in: objectIds } });
  } else if (payload.id) {
    await db.collection("products").deleteOne({ _id: new ObjectId(payload.id) });
  }
  return NextResponse.json({ success: true });
}

import { getDb } from "@/lib/db/client";
import { ObjectId } from "mongodb";

export async function GET() {
  const db = await getDb();
  const products = await db.collection("products").find({}).toArray();
  return NextResponse.json(products);
}

export async function POST(request: Request) {
  const db = await getDb();
  const data = await request.json();
  const result = await db.collection("products").insertOne({
    name: data.name,
    description: data.description,
    price: data.price,
    categoryId: data.categoryId ? new ObjectId(data.categoryId) : null,
    images: data.images || [],
    featured: !!data.featured,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  return NextResponse.json({ insertedId: result.insertedId });
}

export async function PUT(request: Request) {
  const db = await getDb();
  const { id, ...updates } = await request.json();
  const updateDoc: any = { $set: { updatedAt: new Date() } };
  if (updates.name !== undefined) updateDoc.$set.name = updates.name;
  if (updates.description !== undefined) updateDoc.$set.description = updates.description;
  if (updates.price !== undefined) updateDoc.$set.price = updates.price;
  if (updates.categoryId !== undefined) updateDoc.$set.categoryId = new ObjectId(updates.categoryId);
  if (updates.images !== undefined) updateDoc.$set.images = updates.images;
  if (updates.featured !== undefined) updateDoc.$set.featured = updates.featured;

  await db.collection("products").updateOne({ _id: new ObjectId(id) }, updateDoc);
  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  const db = await getDb();
  const { id } = await request.json();
  await db.collection("products").deleteOne({ _id: new ObjectId(id) });
  return NextResponse.json({ success: true });
}
