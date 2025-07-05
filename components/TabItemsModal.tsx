import React, { useState, useMemo, useEffect } from "react";
import { FiShoppingCart, FiPrinter, FiTrash2, FiSearch, FiX } from "react-icons/fi";
import Image from "next/image";
import NightclubReceipt from "./Reciept";

interface Product {
  id: number;
  name: string;
  retailPrice: number;
  categoryId: number;
  imageUrl: string;
  currentStock: number;
  minStock: number;
  supplierPrice: number;
}

interface CartItem extends Product {
  productId: string;
  productName: string;
  retailPrice: number;
  quantity: number;
  tabItemId?: number;
}

interface TabItemsModalProps {
  tabId: string;
  onClose: () => void;
}
interface Category {
  id: string;
  name: string;
}



const NightclubOrders = ({ tabId, onClose }: TabItemsModalProps) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showReceipt, setShowReceipt] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("Cash");

  // Fetch existing tab items when component mounts
  useEffect(() => {
    const fetchTabItems = async () => {
      try {
        const response = await fetch(`/api/tabs/${tabId}/items`);
        if (!response.ok) throw new Error('Failed to fetch tab items');
        const data = await response.json();
        setCart(data);
      } catch (error) {
        console.error('Error fetching tab items:', error);
      }
    };

    fetchTabItems();
  }, [tabId]);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('/api/products');
        if (!response.ok) throw new Error('Failed to fetch products');
        const data = await response.json();
        setProducts(data);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
    fetchCategories();
  }, []);
  
  //fetch categories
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

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === "All" || product.categoryId.toString() === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchTerm, selectedCategory]);

  const addToCart = async (product: Product) => {
    try {
      const response = await fetch('/api/tab-items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tabId,
          name: product.name,
          productId: product.id,
          quantity: 1,
        }),
      });

      if (!response.ok) throw new Error('Failed to add item to tab');
      const newItem = await response.json();

      setCart(prevCart => {
        const existingItem = prevCart.find(item => item.id === product.id);
        if (existingItem) {
          return prevCart.map(item =>
            item.id === product.id 
              ? { 
                  ...item, 
                  quantity: item.quantity + 1, 
                  tabItemId: newItem.id,
                  productId: String(item.productId),
                  productName: item.productName,
                  retailPrice: item.retailPrice
                }
              : item
          );
        }
        return [...prevCart, { 
          ...product, 
          quantity: 1, 
          tabItemId: newItem.id,
          productId: String(product.id),
          productName: product.name,
          retailPrice: product.retailPrice
        }];
      });
    } catch (error) {
      console.error('Error adding item to cart:', error);
    }
  };

  const removeFromCart = async (productId: number, tabItemId?: number) => {
    if (!tabItemId) return;

    try {
      const response = await fetch(`/api/tab-items/${tabItemId}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to remove item from tab');
      
      setCart(prevCart => prevCart.filter(item => item.id !== productId));
    } catch (error) {
      console.error('Error removing item from cart:', error);
    }
  };

  const updateQuantity = async (productId: number, newQuantity: number, tabItemId?: number) => {
    if (newQuantity < 1 || !tabItemId) return;

    try {
      const response = await fetch(`/api/tab-items/${tabItemId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          quantity: newQuantity,
        }),
      });

      if (!response.ok) throw new Error('Failed to update item quantity');

      setCart(prevCart =>
        prevCart.map(item =>
          item.id === productId ? { ...item, quantity: newQuantity } : item
        )
      );
    } catch (error) {
      console.error('Error updating item quantity:', error);
    }
  };
  const handleCategoryFilter = (category: string) => {
    setSelectedCategory(category);
  };

  const totalAmount = cart.reduce((sum, item) => sum + (Number(item.retailPrice) * item.quantity), 0);
  const tax = totalAmount * 0.1;
  const grandTotal = totalAmount + tax;

  const handlePrint = () => {
    setShowReceipt(true);
  };

  const handleCheckout = async () => {
    try {
      const response = await fetch(`/api/tabs/${tabId}/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cart: cart.map(item => ({
            productId: item.productId,     // this is the product.id (assuming that's what your DB expects)
            retailPrice: item.retailPrice,
            quantity: item.quantity,
            tabItemId: item.tabItemId,
            paymentMethod: paymentMethod,
          })),
          totalAmount,
        }),
      });
      if (!response.ok) throw new Error('Checkout failed');
      setShowModal(true);
      setCart([]);
    } catch (error) {
      alert('Checkout failed. Please try again.');
      console.error('Checkout error:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-background text-dark-foreground font-inter flex items-center justify-center">
        <div className="text-xl">Loading products...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-background text-dark-foreground font-inter">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Table Orders</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-dark-secondary rounded-lg transition-colors"
            title="Close table"
          >
            <FiX className="w-6 h-6" />
          </button>
        </div>
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Column - Products */}
          <div className="lg:w-2/3">
            <div className="mb-6">
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-accent" />
                <input
                  type="text"
                  placeholder="Search products..."
                  className="w-full pl-10 pr-4 py-2 bg-dark-card border border-dark-border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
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
            </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map(product => (
                <div key={product.id} className="bg-dark-card rounded-lg overflow-hidden shadow-lg transition-transform hover:scale-105">
                  <Image
                    height={200}
                    width={200}
                    src={product.imageUrl || '/placeholder.png'}
                    alt={product.name}
                    className="w-full h-48 object-cover"
                    loading="lazy"
                  />
                  <div className="p-4">

                    <h3 className="text-lg font-bold mb-2">{product.name}</h3>
                    <p className="text-accent-foreground mb-4">M{Number(product.retailPrice).toFixed(2)}</p>
                    <button
                      onClick={() => addToCart(product)}
                      className="w-full bg-primary text-primary-foreground py-2 rounded-lg hover:bg-opacity-90 transition-colors"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column - Cart */}
          <div className="lg:w-1/3">
            <div className="bg-gray-200 rounded-lg p-6 sticky top-4">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <FiShoppingCart /> Cart
              </h2>

              {cart.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Your cart is empty</p>
              ) : (
                <>
                  <div className="space-y-4 mb-6">
                    {cart.map(item => (
                      <div key={item.id} className="flex items-center justify-between py-2 border-b border-dark-border">
                        <div>
                          <h4 className="font-medium">{item.productName}</h4>
                          <p className="text-sm text-accent-foreground">M{Number(item.retailPrice).toFixed(2)}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <button
                              className="px-2 py-1 bg-dark-secondary rounded"
                              onClick={() => updateQuantity(item.id, item.quantity - 1, item.tabItemId)}
                            >
                              -
                            </button>
                            <span>{item.quantity}</span>
                            <button
                              className="px-2 py-1 bg-dark-secondary rounded"
                              onClick={() => updateQuantity(item.id, item.quantity + 1, item.tabItemId)}
                            >
                              +
                            </button>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.id, item.tabItemId)}
                            className="text-destructive"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2 mb-6">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>M{totalAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Service Fee (10%)</span>
                      <span>M{tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span>M{grandTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label htmlFor="paymentMethod" className="block text-sm font-medium mb-2">
                        Payment Method
                      </label>
                      <select
                        id="paymentMethod"
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-full px-3 py-2 border border-dark-border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none bg-white text-dark-foreground"
                      >
                        <option value="Cash">Cash</option>
                        <option value="Card">Card</option>
                        <option value="Mpesa">Mpesa</option>
                        <option value="Ecocash">Ecocash</option>
                        <option value="Ewallet">Ewallet</option>
                      </select>
                    </div>
                    
                    <div className="space-y-2">
                      <button
                        onClick={handlePrint}
                        className="w-full bg-dark-secondary text-dark-foreground py-2 rounded-lg flex items-center justify-center gap-2"
                      >
                        <FiPrinter /> Print Bill
                      </button>
                      <button
                        onClick={handleCheckout}
                        className="w-full bg-primary text-primary-foreground py-2 rounded-lg"
                      >
                        Checkout
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Checkout Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-[url('/collage.jpg')] bg-cover bg-center bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-primary text-primary-foreground rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Order Confirmation</h3>
            <p className="mb-4">Your order has been placed successfully!</p>
            <button
              onClick={() => {
                setShowModal(false);
                setCart([]);
              }}
              className="w-full bg-primary text-primary-foreground py-2 rounded-lg"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      <NightclubReceipt
        orderItems={cart.map(item => ({
          id: item.id,
          name: item.productName,
          quantity: item.quantity,
          price: Number(item.retailPrice),
        }))}
        subtotal={totalAmount}
        tax={tax}
        total={grandTotal}
        taxRate={10}
        currency={"M"}
        paymentMethod={paymentMethod}
        visible={showReceipt}
        onClose={() => setShowReceipt(false)}
      />
    </div>
  );
};

export default NightclubOrders;