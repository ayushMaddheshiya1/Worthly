"use server";

import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export async function POST(request: Request) {
  const form = await request.formData();
  const files = form.getAll("files");
  const urls: string[] = [];
  const uploadDir = path.join(process.cwd(), "public", "assets", "products");

  // Ensure directory exists
  await fs.mkdir(uploadDir, { recursive: true });

  for (const file of files) {
    if (file instanceof Blob) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const ext = file.type.split("/")[1] || "jpg";
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`;
      const filePath = path.join(uploadDir, fileName);
      await fs.writeFile(filePath, buffer);
      urls.push(`/assets/products/${fileName}`);
    }
  }

  return NextResponse.json({ urls });
}
