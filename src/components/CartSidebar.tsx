'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { X, ShoppingBag, Plus, Minus, Trash2, Tag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useUI } from '@/context/UIContext';

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartSidebar({ isOpen, onClose }: CartSidebarProps) {
  const router = useRouter();
  const { cart, cartTotal, updateQuantity, removeFromCart } = useCart();
  const { addToast } = useUI();
  
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState('');

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCoupon = coupon.trim().toUpperCase();
    
    if (cleanCoupon === 'NEOCART20') {
      setDiscount(0.20);
      setAppliedCoupon('NEOCART20');
      addToast('Coupon NEOCART20 applied! 20% discount added.', 'success');
    } else if (cleanCoupon === 'WELCOME10') {
      setDiscount(0.10);
      setAppliedCoupon('WELCOME10');
      addToast('Coupon WELCOME10 applied! 10% discount added.', 'success');
    } else {
      addToast('Invalid coupon code.', 'error');
    }
    setCoupon('');
  };

  const finalTotal = parseFloat((cartTotal * (1 - discount)).toFixed(2));
  const savings = parseFloat((cartTotal * discount).toFixed(2));

  const handleCheckoutClick = () => {
    onClose();
    // Redirect to the main cart / checkout page, passing the coupon code in the query
    const couponQuery = appliedCoupon ? `?coupon=${appliedCoupon}` : '';
    router.push(`/cart${couponQuery}`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-950/65 backdrop-blur-sm transition-opacity" onClick={onClose} />

      <div className="absolute inset-y-0 right-0 max-w-full flex">
        <div className="w-screen max-w-md glass-panel border-l border-white/5 flex flex-col shadow-2xl">
          {/* Header */}
          <div className="px-4 py-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-cyan-400" />
              <h2 className="text-lg font-bold text-white tracking-wide">NeoCart Compartment</h2>
            </div>
            <button onClick={onClose} className="p-1 rounded hover:bg-white/5 text-slate-400 hover:text-white transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-20 text-slate-500 gap-3">
                <ShoppingBag className="h-12 w-12 opacity-30 text-purple-400 animate-pulse" />
                <p className="text-sm">Your shopping cartridge is currently empty.</p>
              </div>
            ) : (
              cart.map(item => (
                <div key={item.id} className="flex gap-4 p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
                  <img src={item.imageUrl} alt={item.name} className="h-16 w-16 object-cover rounded-lg bg-slate-800 border border-slate-700/50" />
                  
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-white truncate">{item.name}</h4>
                      <p className="text-xs text-cyan-400 mt-0.5">${item.price}</p>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-md px-1.5 py-0.5">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="text-slate-400 hover:text-white p-0.5"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="text-xs text-white font-mono w-4 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="text-slate-400 hover:text-white p-0.5"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <button
                        onClick={() => {
                          removeFromCart(item.id);
                          addToast('Removed from cart', 'info');
                        }}
                        className="text-slate-500 hover:text-red-400 p-1 rounded hover:bg-white/5 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Billing Details */}
          {cart.length > 0 && (
            <div className="p-4 border-t border-slate-800 bg-slate-950/50 flex flex-col gap-4">
              {/* Coupon Form */}
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Enter code (e.g. NEOCART20)"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md bg-slate-900 border border-slate-800 focus:outline-none focus:border-cyan-500 text-white"
                  />
                  <Tag className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
                </div>
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-semibold rounded-md cyber-button-cyan"
                >
                  Apply
                </button>
              </form>

              {/* Price Breakdown */}
              <div className="flex flex-col gap-1.5 text-xs text-slate-400 font-mono">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="text-white">${cartTotal}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-purple-400">
                    <span>Discount ({appliedCoupon}):</span>
                    <span>-${savings}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-800 pt-2 text-sm font-bold">
                  <span className="text-slate-300">Neo Total:</span>
                  <span className="text-cyan-400">${finalTotal}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <button
                onClick={handleCheckoutClick}
                className="w-full py-2.5 rounded-lg text-sm font-bold text-center uppercase tracking-wider cyber-button-purple"
              >
                Proceed to Checkout
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
