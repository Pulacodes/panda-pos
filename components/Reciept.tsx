import Image from "next/image";
import React from "react";
import { FaPrint,FaEnvelope, FaShare } from "react-icons/fa";
import { FiX } from "react-icons/fi";

interface ReceiptItem {
  id: number | string;
  name: string;
  quantity: number;
  price: number;
}

interface NightclubReceiptProps {
  orderItems: ReceiptItem[];
  subtotal: number;
  tax: number;
  total: number;
  taxRate: number;
  currency: string;
  paymentMethod?: string;
  visible: boolean;
  onClose?: () => void;
}

const NightclubReceipt: React.FC<NightclubReceiptProps> = ({
  orderItems,
  subtotal,
  tax,
  total,
  taxRate,
  currency,
  paymentMethod = "Cash",
  visible,
  onClose,
}) => {
  if (!visible) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleEmailReceipt = () => {
    console.log("Email receipt functionality");
  };

  const handleShare = () => {
    console.log("Share receipt functionality");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-40 flex items-center justify-center font-inter print:static print:bg-transparent">
      <div className="print-area w-full max-w-md bg-card p-6 rounded-lg shadow-lg space-y-6 relative print:shadow-none print:bg-white">
        {/* Close button for modal */}
        {onClose && (
          <button
          onClick={onClose}
          className="absolute top-2 right-2 text-lg text-red-500 hover:text-gray-800 print-hidden"
        >
        
            <FiX className="w-6 h-6" />
          </button>
        )}
        {/* Header */}
        <div className="text-center space-y-2 border-b border-border pb-4">
          <h1 className="text-2xl font-bold text-foreground">PANDA NIGHTCLUB</h1>
          <Image
            width={200}
            height={200}
            src="/wlogo.jpg"
            alt="Lunar Lounge Logo"
            className="w-16 h-16 mx-auto rounded-full"
          />
          
        </div>

        {/* Order Details */}
        <div className="space-y-4">
          <div className="flex justify-between text-sm font-bold text-foreground border-b border-border pb-2">
            <span>Item</span>
            <div className="flex gap-8">
              <span>Qty</span>
              <span>Price</span>
              <span>Total</span>
            </div>
          </div>

          {orderItems.map((item) => (
            <div key={item.id} className="flex justify-between text-sm text-foreground">
              <span>{item.name}</span>
              <div className="flex gap-8">
                <span className="w-8 text-center">{item.quantity}</span>
                <span className="w-16 text-right font-mono">{currency}{item.price.toFixed(2)}</span>
                <span className="w-16 text-right font-mono">{currency}{(item.quantity * item.price).toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Price Breakdown */}
        <div className="space-y-2 border-t border-border pt-4">
          <div className="flex justify-between text-sm">
            <span>Subtotal</span>
            <span className="font-mono">{currency}{subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Service Fee ({taxRate}%)</span>
            <span className="font-mono">{currency}{tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-bold text-lg border-t border-border pt-2">
            <span>Total</span>
            <span className="font-mono">{currency}{total.toFixed(2)}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="text-sm text-gray-500 space-y-2 border-t border-border pt-4">
          <div className="flex justify-between">
            <span>Payment Method:</span>
            <span>{paymentMethod}</span>
          </div>
          <div className="flex justify-between">
            <span>Transaction ID:</span>
            <span>LL-2023112501</span>
          </div>
          
          <p className="text-center mt-4">Thank you for partying with us!</p>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center gap-4 pt-4 border-t border-border print-hidden">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded hover:opacity-90 transition-opacity"
          >
            <FaPrint /> Print
          </button>
          <button
            onClick={handleEmailReceipt}
            className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded hover:opacity-90 transition-opacity"
          >
            <FaEnvelope /> Email
          </button>
          <button
            onClick={handleShare}
            className="flex items-center gap-2 px-4 py-2 bg-accent text-accent-foreground rounded hover:opacity-90 transition-opacity"
          >
            <FaShare /> Share
          </button>
        </div>
      </div>
    </div>
  );
};

export default NightclubReceipt;