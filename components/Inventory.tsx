'use client';

import React, { useState, useEffect, useRef } from "react";
import { FiGrid, FiList, FiSearch, FiPlus } from "react-icons/fi";
import { format } from "date-fns";
import AddProductModal from "./AddProductModal";
import StockUpdateModal from "./StockUpdateModal";
import Image from "next/image";
import { useRouter } from 'next/navigation';

interface InventoryItem {
  id: string;
  name: string;
  currentStock: number;
  categoryId: string;
  minStock: number;
  imageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

interface Category {
  id: string;
  name: string;
}

const InventoryManagement = () => {
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<InventoryItem | null>(null);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const barcodeBuffer = useRef("");
  const barcodeTimeout = useRef<NodeJS.Timeout | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetchInventory();
    fetchCategories();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        const scanned = barcodeBuffer.current;
        barcodeBuffer.current = "";
        if (scanned) {
          fetch(`/api/products?barcode=${encodeURIComponent(scanned)}`)
            .then(res => res.ok ? res.json() : null)
            .then(product => {
              if (product && product.id) {
                setSelectedProduct(product);
                setIsModalOpen(true);
              }
            });
        }
        return;
      }
      if (e.key.length === 1) {
        barcodeBuffer.current += e.key;
        if (barcodeTimeout.current) clearTimeout(barcodeTimeout.current);
        barcodeTimeout.current = setTimeout(() => {
          barcodeBuffer.current = "";
        }, 100);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (barcodeTimeout.current) clearTimeout(barcodeTimeout.current);
    };
  }, []);

  const fetchInventory = async () => {
    try {
      const response = await fetch('/api/products');
      if (!response.ok) throw new Error('Failed to fetch inventory');
      const data = await response.json();
      setInventory(data);
    } catch (err) {
      setError('Failed to load inventory');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      if (!response.ok) throw new Error('Failed to fetch categories');
      const data = await response.json();
      setCategories(data);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const getStockStatus = (current: number, min: number): string => {
    if (current <= min / 2) return "text-destructive";
    if (current <= min) return "text-chart-4";
    return "text-chart-2";
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleCategoryFilter = (category: string) => {
    setSelectedCategory(category);
  };

  const filteredInventory = inventory
    .filter(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .filter(item => selectedCategory === "all" || item.categoryId === selectedCategory);

  const handleUpdateStock = (product: InventoryItem) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  if (loading) return <div className="min-h-screen bg-background p-6">Loading...</div>;
  if (error) return <div className="min-h-screen bg-background p-6 text-destructive">{error}</div>;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-heading font-heading mb-4">Inventory Management</h1>
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <button
        className="px-4 py-2 bg-green-600 text-white rounded"
        onClick={() => setShowModal(true)}
      >
        Add Product
      </button>
      <AddProductModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={() => {
          router.refresh();
          setShowModal(false);
        }}
      />
            <div className="relative flex-1">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-accent" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={handleSearch}
                className="w-full pl-10 pr-4 py-2 border rounded focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="flex gap-4 items-center">
              <select
                value={selectedCategory}
                onChange={(e) => handleCategoryFilter(e.target.value)}
                className="p-2 border rounded focus:ring-2 focus:ring-primary"
              >
                <option value="all">All Categories</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <div className="flex gap-2 bg-muted rounded-lg p-1">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2 rounded ${viewMode === "grid" ? "bg-card shadow" : ""}`}
                >
                  <FiGrid size={20} />
                </button>
                <button
                  onClick={() => setViewMode("table")}
                  className={`p-2 rounded ${viewMode === "table" ? "bg-card shadow" : ""}`}
                >
                  <FiList size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredInventory.map(product => (
              <div key={product.id} className="bg-card rounded-lg shadow-sm overflow-hidden">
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
                <div className="p-4">
                  <h3 className="font-body text-lg mb-2">{product.name}</h3>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm">
                      Category: {categories.find(c => c.id === product.categoryId)?.name || 'Unknown'}
                    </span>
                    <span className={`font-body ${getStockStatus(product.currentStock, product.minStock)}`}>
                      Stock: {product.currentStock}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">
                      Last updated: {format(new Date(product.updatedAt), "MMM dd, yyyy")}
                    </span>
                    <button
                      onClick={() => handleUpdateStock(product)}
                      className="flex items-center gap-2 bg-primary text-white px-3 py-1 rounded hover:bg-opacity-90"
                    >
                      <FiPlus size={16} /> Add Stock
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-card rounded-lg shadow-sm overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-body">Product</th>
                  <th className="px-6 py-3 text-left text-sm font-body">Category</th>
                  <th className="px-6 py-3 text-left text-sm font-body">Current Stock</th>
                  <th className="px-6 py-3 text-left text-sm font-body">Last Updated</th>
                  <th className="px-6 py-3 text-left text-sm font-body">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredInventory.map(product => (
                  <tr key={product.id}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {product.imageUrl ? (
                          <Image
                            src={product.imageUrl}
                            alt={product.name}
                            width={48}
                            height={48}
                            className="object-cover rounded"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-muted rounded flex items-center justify-center">
                            <span className="text-accent text-xs">No Image</span>
                          </div>
                        )}
                        <span className="font-body">{product.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {categories.find(c => c.id === product.categoryId)?.name || 'Unknown'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`font-body ${getStockStatus(product.currentStock, product.minStock)}`}>
                        {product.currentStock}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {format(new Date(product.updatedAt), "MMM dd, yyyy")}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleUpdateStock(product)}
                        className="flex items-center gap-2 bg-primary text-white px-3 py-1 rounded hover:bg-opacity-90"
                      >
                        <FiPlus size={16} /> Add Stock
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {isModalOpen && selectedProduct && (
          <StockUpdateModal
            product={selectedProduct}
            onClose={() => {
              setIsModalOpen(false);
              setSelectedProduct(null);
            }}
            onSuccess={async () => {
              router.refresh();
              setIsModalOpen(false);
              setSelectedProduct(null);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default InventoryManagement;