import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/client";
import { ObjectId } from "mongodb";

export async function GET() {
  const db = await getDb();
  const categories = await db.collection("categories").find({}).toArray();
  return NextResponse.json(categories);
}

export async function POST(request: Request) {
  const db = await getDb();
  const data = await request.json();
  const result = await db.collection("categories").insertOne({
    name: data.name,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  return NextResponse.json({ insertedId: result.insertedId });
}

export async function PUT(request: Request) {
  const db = await getDb();
  const { id, name } = await request.json();
  await db.collection("categories").updateOne(
    { _id: new ObjectId(id) },
    { $set: { name, updatedAt: new Date() } }
  );
  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  const db = await getDb();
  const { id } = await request.json();
  await db.collection("categories").deleteOne({ _id: new ObjectId(id) });
  return NextResponse.json({ success: true });
}
