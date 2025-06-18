'use client';

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import Image from "next/image";

type Product = {
  id: number;
  name: string;
  retailPrice: number;
  imageUrl: string;
};

export default function POSPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<Product[]>([]);

  useEffect(() => {
    fetch('/api/products').then(res => res.json()).then(setProducts);
  }, []);

  const addToCart = (product: Product) => {
    setCart(prev => [...prev, product]);
  };

  const total = cart.reduce((sum, p) => sum + p.retailPrice, 0);

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">PANDA POS</h1>
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2">
          <h2 className="text-lg mb-2">Products</h2>
          <div className="grid grid-cols-3 gap-2">
            {products.map(product => (
              <div key={product.id} className="bg-white p-2 rounded shadow">
                <div className="relative h-48">
                  {product.imageUrl ? (
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      fill
                      className="object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center">
                      <span className="text-accent">No Image</span>
                    </div>
                  )}
                </div>
                <p>{product.name}</p>
                <p>${product.retailPrice}</p>
                <Button onClick={() => addToCart(product)} className="mt-2 w-full">Add</Button>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-lg mb-2">Cart</h2>
          <ul className="bg-white p-4 rounded shadow space-y-2">
            {cart.map((item, idx) => (
              <li key={idx}>{item.name} - ${item.retailPrice}</li>
            ))}
          </ul>
          <p className="mt-4 font-bold">Total: ${total}</p>
          <Button className="mt-2 w-full">Checkout</Button>
        </div>
      </div>
    </div>
  );
}
