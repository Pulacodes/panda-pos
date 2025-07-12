import React, { useState, useEffect, useRef } from "react";
import { FiX } from "react-icons/fi";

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

interface StockUpdateModalProps {
  product: InventoryItem;
  onClose: () => void;
  onSuccess: () => void;
}

const StockUpdateModal: React.FC<StockUpdateModalProps> = ({ product, onClose, onSuccess }) => {
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const barcodeBuffer = useRef("");
  const barcodeTimeout = useRef<NodeJS.Timeout | null>(null);
  const [barcode, setBarcode] = useState("");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        if (/^\d+$/.test(barcodeBuffer.current)) {
          setQuantity(barcodeBuffer.current);
        }
        barcodeBuffer.current = "";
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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!quantity || parseInt(quantity) <= 0) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/products/update-stock', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productId: product.id,
          quantity: parseInt(quantity),
          reason
        }),
      });
      if (!response.ok) throw new Error('Failed to update stock');
      onSuccess();
    } catch {
      setError('Failed to update stock');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[url('/collage.jpg')] bg-cover bg-center flex items-center justify-center z-50">
      <div className="bg-card p-6 rounded-lg w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-heading">Update Stock</h3>
          <button onClick={onClose} className="text-accent hover:text-destructive">
            <FiX size={24} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-body mb-2">Barcode</label>
            <input
              type="text"
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              className="w-full p-2 border rounded focus:ring-2 focus:ring-primary"
              placeholder="Enter or scan barcode"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-body mb-2">Product Name</label>
            <input
              type="text"
              value={product.name}
              disabled
              className="w-full p-2 border rounded bg-muted"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-body mb-2">Quantity to Add</label>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              min="1"
              required
              className="w-full p-2 border rounded focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-body mb-2">Reason (Optional)</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full p-2 border rounded focus:ring-2 focus:ring-primary"
            />
          </div>
          {error && <div className="text-destructive mb-2">{error}</div>}
          <button
            type="submit"
            className="w-full bg-primary text-white py-2 rounded hover:bg-opacity-90"
            disabled={loading}
          >
            {loading ? 'Updating...' : 'Update Stock'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default StockUpdateModal; 