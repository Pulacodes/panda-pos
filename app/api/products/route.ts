//api/products/route.ts
import { db } from "@/lib/db";
import { products } from "@/drizzle/schema";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const barcode = searchParams.get('barcode');
    if (barcode) {
      const product = await db.select().from(products).where(eq(products.barcode, barcode));
      if (product.length === 0) {
        return NextResponse.json({ error: 'Product not found' }, { status: 404 });
      }
      return NextResponse.json(product[0]);
    }
    const allProducts = await db.select().from(products);
    return NextResponse.json(allProducts);
  } catch (error) {
    console.error('Failed to fetch products:', error);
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
