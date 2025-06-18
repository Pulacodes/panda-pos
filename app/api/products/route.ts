//api/products/route.ts
import { db } from "@/lib/db";
import { products } from "@/drizzle/schema";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const allProducts = await db.select().from(products);
    return NextResponse.json(allProducts);
  } catch (error) {
    console.error('Failed to fetch products:',error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { name, categoryId, currentStock, minStock, imageUrl, retailPrice, supplierPrice } = await req.json();
    
    const newProduct = await db.insert(products).values({
      name,
      categoryId,
      currentStock: currentStock || 0,
      minStock: minStock || 0,
      retailPrice,
      supplierPrice,
      imageUrl,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();

    return NextResponse.json(newProduct[0]);
  } catch (error) {
    console.error('Failed to create product:',error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
