import React, { useState, useMemo, useEffect } from "react";
import { FiShoppingCart, FiPrinter, FiTrash2, FiSearch, FiX, FiDollarSign } from "react-icons/fi";
import Image from "next/image";
import NightclubReceipt from "./Reciept";
import { useSession } from 'next-auth/react';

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
  onRefresh?: () => void;
}
interface Category {
  id: string;
  name: string;
}

interface PaymentMethod {
  method: string;
  amount: number;
}

const NightclubOrders = ({ tabId, onClose, onRefresh }: TabItemsModalProps) => {
  const { data: session } = useSession();
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showReceipt, setShowReceipt] = useState(false);
  const [paymentMethod] = useState("Cash");
  const [placedOrders, setPlacedOrders] = useState<CartItem[][]>([]);
  const [barcodeInput, setBarcodeInput] = useState('');
  
  // New state for enhanced payment system
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showCashModal, setShowCashModal] = useState(false);
  const [givenCash, setGivenCash] = useState('');
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("Cash");
  const [paymentAmount, setPaymentAmount] = useState('');

  const [tabType, setTabType] = useState<string>('normal');
  const [tabName, setTabName] = useState<string>('');
  const [forbidden, setForbidden] = useState(false);

  const handleBarcodeKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const barcode = barcodeInput.trim();
      if (!barcode) return;
  
      try {
        const response = await fetch(`/api/products?barcode=${barcode}`);
        if (!response.ok) throw new Error('Product not found');
        const product = await response.json();
        await addToCart(product); // reuse your existing logic
        setBarcodeInput(''); // clear after scan
      } catch (error) {
        console.error('Error scanning barcode:', error);
      }
    }
  };
  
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

  // Fetch tab details on mount
  useEffect(() => {
    const fetchTabDetails = async () => {
      try {
        const res = await fetch(`/api/tabs/${tabId}`);
        if (!res.ok) {
          if (res.status === 403) setForbidden(true);
          throw new Error('Failed to fetch tab details');
        }
        const tab = await res.json();
        setTabType(tab.type || 'normal');
        setTabName(tab.name || '');
        if (tab.type === 'riders' && session?.user?.role !== 'admin') {
          setForbidden(true);
        }
      } catch (e) {
        console.error('Error fetching tab details:', e);
        setForbidden(true);
      }
    };
    fetchTabDetails();
  }, [tabId, session]);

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
    if (isRidersTab) {
      if (ridersItemCount >= maxRidersItems) {
        alert('Riders tab can have a maximum of 6 items.');
        return;
      }
      if (!isHostsRidersTab && (ridersTotalValue + Number(product.retailPrice) > maxRidersValue)) {
        alert('Riders tab cannot exceed a total value of 280.');
        return;
      }
    }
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
  const handleVoidOrder = (orderIndex: number) => {
  if (session?.user?.role !== 'admin') {
    const pin = prompt('Enter admin PIN:');
    if (pin !== '1234') { // replace with real secure check
      alert('Invalid PIN');
      return;
    }
  }

  // Return items to cart
  const voidedOrder = placedOrders[orderIndex];
  setCart(prev => [...prev, ...voidedOrder]);

  // Remove from placedOrders
  setPlacedOrders(prev => prev.filter((_, i) => i !== orderIndex));
};
  
  const handleCategoryFilter = (category: string) => {
    setSelectedCategory(category);
  };

  // Riders tab rules
  const isRidersTab = tabType === 'riders';
  const isHostsRidersTab = isRidersTab && tabName === 'Hosts';
  const maxRidersItems = 6;
  const maxRidersValue = 280;
  const ridersItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const ridersTotalValue = cart.reduce((sum, item) => sum + (Number(item.retailPrice) * item.quantity), 0);

  // Calculate service fee only for non-admin/bartender
  const isAdminOrBartender = session?.user?.role === 'admin' || session?.user?.role === 'bartender';
  const totalAmount = isRidersTab ? 0 : cart.reduce((sum, item) => sum + (Number(item.retailPrice) * item.quantity), 0);
  const tax = isRidersTab ? 0 : (isAdminOrBartender ? 0 : totalAmount * 0.1);
  const grandTotal = isRidersTab ? 0 : totalAmount + tax;

  // Calculate remaining amount for multiple payment methods
  const totalPaid = paymentMethods.reduce((sum, pm) => sum + pm.amount, 0);
  const remainingAmount = grandTotal - totalPaid;

  const handlePrint = () => {
    setShowReceipt(true);
  };
  const handlePlaceOrder = () => {
  if (cart.length === 0) return;

  // Move current cart to placedOrders
  setPlacedOrders(prev => [...prev, cart]);

  // Print slip
  setShowReceipt(true);

  // Clear cart
  setCart([]);
};


  const handleCheckout = () => {
    setPaymentMethods([]);
    setShowPaymentModal(true);
  };

  const handleAddPayment = () => {
    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    if (selectedPaymentMethod === "Cash") {
      if (amount < remainingAmount) {
        alert('Cash amount must be greater than or equal to the remaining amount');
        return;
      }
      setGivenCash(amount.toString());
      setShowCashModal(true);
      return;
    }

    // For non-cash payments, add directly
    const newPayment: PaymentMethod = {
      method: selectedPaymentMethod,
      amount: amount
    };

    setPaymentMethods(prev => [...prev, newPayment]);
    setPaymentAmount('');
    setSelectedPaymentMethod("Cash");
  };

  const handleCashPayment = () => {
    const cashAmount = parseFloat(givenCash);
    const newPayment: PaymentMethod = {
      method: "Cash",
      amount: cashAmount
    };

    setPaymentMethods(prev => [...prev, newPayment]);
    setGivenCash('');
    setShowCashModal(false);
  };

  const handleRemovePayment = (index: number) => {
    setPaymentMethods(prev => prev.filter((_, i) => i !== index));
  };

  const handleCompleteCheckout = async () => {
    try {
      const response = await fetch(`/api/tabs/${tabId}/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cart: cart.map(item => ({
            productId: item.productId,
            retailPrice: item.retailPrice,
            quantity: item.quantity,
            tabItemId: item.tabItemId,
            paymentMethods: paymentMethods,
          })),
          totalAmount: grandTotal,
          paymentMethods: paymentMethods,
        }),
      });
      if (!response.ok) throw new Error('Checkout failed');
      setShowModal(true);
      setCart([]);
      setPaymentMethods([]);
      setShowPaymentModal(false);
      if (onRefresh) onRefresh();
    } catch (error) {
      alert('Checkout failed. Please try again.');
      console.error('Checkout error:', error);
    }
  };

  const calculateChange = () => {
    const cashAmount = parseFloat(givenCash);
    if (isNaN(cashAmount)) return 0;
    return cashAmount - grandTotal;
  };

  if (forbidden) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-background text-red-600 font-bold text-xl">
        Forbidden: You do not have access to this tab.
      </div>
    );
  }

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
              <input
              type="text"
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              onKeyDown={handleBarcodeKeyDown}
              autoFocus
              className="opacity-0 absolute top-0 left-0 w-1 h-1 z-[-1]"
              placeholder="Scan barcode"
              />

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
                    {paymentMethods.length > 0 && (
                      <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                        <h4 className="font-semibold mb-2 text-sm">Applied Payments:</h4>
                        {paymentMethods.map((pm, index) => (
                          <div key={index} className="flex justify-between items-center py-1 text-sm">
                            <span>{pm.method}: M{pm.amount.toFixed(2)}</span>
                            <button
                              onClick={() => handleRemovePayment(index)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <FiTrash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                        <div className="mt-2 pt-2 border-t border-gray-200">
                          <div className="flex justify-between text-sm">
                            <span>Paid:</span>
                            <span>M{totalPaid.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-sm font-semibold">
                            <span>Remaining:</span>
                            <span className={remainingAmount <= 0 ? 'text-green-600' : 'text-red-600'}>
                              M{remainingAmount.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                    <button
  onClick={handlePlaceOrder}
  className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
  disabled={cart.length === 0}
>
  Place Order
</button>

                    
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
                        disabled={cart.length === 0}
                      >
                        {remainingAmount <= 0 && paymentMethods.length > 0 ? 'Complete Checkout' : 'Checkout'}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Placed Orders Section */}
{placedOrders.length > 0 && (
  <div className="mt-8 bg-white rounded-lg p-6 shadow">
    <h2 className="text-xl font-bold mb-4">Placed Orders</h2>
    {placedOrders.map((order, index) => (
      <div key={index} className="mb-4 p-4 border rounded-lg">
        <h3 className="font-semibold mb-2">Order #{index + 1}</h3>
        {order.map(item => (
          <div key={item.id} className="flex justify-between">
            <span>{item.productName} x {item.quantity}</span>
            <span>M{(item.quantity * item.retailPrice).toFixed(2)}</span>
          </div>
        ))}
        <button
          onClick={() => handleVoidOrder(index)}
          className="mt-2 bg-red-500 text-white px-4 py-1 rounded"
        >
          Void Order
        </button>
      </div>
    ))}
  </div>
)}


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

      {/* Payment Method Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Payment Methods</h3>
            
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Total Amount: M{grandTotal.toFixed(2)}</p>
              <p className="text-sm text-gray-600 mb-2">Remaining: M{remainingAmount.toFixed(2)}</p>
            </div>

            {paymentMethods.length > 0 && (
              <div className="mb-4">
                <h4 className="font-semibold mb-2">Applied Payments:</h4>
                {paymentMethods.map((pm, index) => (
                  <div key={index} className="flex justify-between items-center py-2 border-b">
                    <span>{pm.method}: M{pm.amount.toFixed(2)}</span>
                    <button
                      onClick={() => handleRemovePayment(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Payment Method</label>
                <select
                  value={selectedPaymentMethod}
                  onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
                >
                  <option value="Cash">Cash</option>
                  <option value="Card">Card</option>
                  <option value="Mpesa">Mpesa</option>
                  <option value="Ecocash">Ecocash</option>
                  <option value="Ewallet">Ewallet</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Amount</label>
                <input
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleAddPayment}
                  className="flex-1 bg-primary text-white py-2 rounded-lg hover:bg-opacity-90"
                >
                  Add Payment
                </button>
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>

              {remainingAmount <= 0 && (
                <button
                  onClick={handleCompleteCheckout}
                  className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
                >
                  Complete Checkout
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Cash Payment Modal */}
      {showCashModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <FiDollarSign /> Cash Payment
            </h3>
            
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Total Amount: M{grandTotal.toFixed(2)}</p>
              <p className="text-sm text-gray-600 mb-2">Given Cash: M{givenCash || '0.00'}</p>
              <p className="text-lg font-bold text-green-600">
                Change: M{calculateChange().toFixed(2)}
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Cash Received</label>
                <input
                  type="number"
                  value={givenCash}
                  onChange={(e) => setGivenCash(e.target.value)}
                  placeholder="Enter cash amount"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleCashPayment}
                  className="flex-1 bg-primary text-white py-2 rounded-lg hover:bg-opacity-90"
                >
                  Confirm Payment
                </button>
                <button
                  onClick={() => setShowCashModal(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </div>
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
        paymentMethod={paymentMethods.length > 0 ? paymentMethods.map(pm => `${pm.method}: M${pm.amount.toFixed(2)}`).join(', ') : paymentMethod}
        visible={showReceipt}
        onClose={() => setShowReceipt(false)}
      />
    </div>
  );
};

export default NightclubOrders;
