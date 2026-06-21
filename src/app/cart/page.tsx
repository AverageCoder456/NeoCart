'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { ShoppingBag, CreditCard, MapPin, CheckCircle2, Ticket, ChevronRight, Loader2, ArrowLeft } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useUI } from '@/context/UIContext';
import { useAuth } from '@/context/AuthContext';

function CartContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { cart, cartTotal, clearCart, removeFromCart, updateQuantity } = useCart();
  const { addToast } = useUI();

  // Navigation Steps: 'cart' -> 'checkout' -> 'processing' -> 'confirmation'
  const [step, setStep] = useState<'cart' | 'checkout' | 'processing' | 'confirmation'>('cart');
  const [placedOrder, setPlacedOrder] = useState<any>(null);

  // Checkout Form States
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('United States');

  // Payment Form States
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  // Coupon State
  const [couponCode, setCouponCode] = useState(searchParams.get('coupon') || '');
  const [discountPercent, setDiscountPercent] = useState(0);

  // Initialize coupon discount from URL query if present
  useEffect(() => {
    const coupon = searchParams.get('coupon');
    if (coupon) {
      const cleanCoupon = coupon.trim().toUpperCase();
      if (cleanCoupon === 'NEOCART20') {
        setDiscountPercent(0.20);
      } else if (cleanCoupon === 'WELCOME10') {
        setDiscountPercent(0.10);
      }
    }
  }, [searchParams]);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCoupon = couponCode.trim().toUpperCase();
    if (cleanCoupon === 'NEOCART20') {
      setDiscountPercent(0.20);
      addToast('Coupon NEOCART20 applied! 20% discount added.', 'success');
    } else if (cleanCoupon === 'WELCOME10') {
      setDiscountPercent(0.10);
      addToast('Coupon WELCOME10 applied! 10% discount added.', 'success');
    } else {
      addToast('Invalid coupon code.', 'error');
      setDiscountPercent(0);
    }
  };

  const discountAmount = parseFloat((cartTotal * discountPercent).toFixed(2));
  const finalAmount = parseFloat((cartTotal - discountAmount).toFixed(2));

  const handleProceedToCheckout = () => {
    if (!user) {
      addToast('Please login to continue to checkout', 'info');
      router.push('/login');
      return;
    }
    setStep('checkout');
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !address || !city || !postalCode || !country) {
      addToast('Please fill in all shipping details', 'error');
      return;
    }
    if (cardNumber.length < 16 || expiry.length < 4 || cvv.length < 3) {
      addToast('Invalid payment card credentials', 'error');
      return;
    }

    setStep('processing');

    // Simulate Payment Node Processing
    setTimeout(async () => {
      try {
        const orderItems = cart.map(item => ({ id: item.id, quantity: item.quantity }));
        
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: orderItems,
            shippingAddress: { fullName, address, city, postalCode, country },
            paymentMethod: 'Credit Card',
            couponCode: discountPercent > 0 ? (discountPercent === 0.20 ? 'NEOCART20' : 'WELCOME10') : undefined
          })
        });

        if (res.ok) {
          const data = await res.json();
          setPlacedOrder(data.order);
          clearCart();
          addToast('Order processed successfully!', 'success');
          setStep('confirmation');
        } else {
          const data = await res.json();
          addToast(data.error || 'Failed to place order', 'error');
          setStep('checkout');
        }
      } catch (err) {
        addToast('Network error placing order', 'error');
        setStep('checkout');
      }
    }, 2500); // 2.5s matrix processing animation
  };

  // Step Renders
  if (step === 'processing') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center gap-4">
        <Loader2 className="h-10 w-10 text-cyan-400 animate-spin" />
        <h2 className="text-xl font-bold uppercase tracking-wider text-white">Accessing Secure Payment Gateways</h2>
        <p className="text-xs text-slate-500 font-mono">Configuring secure quantum channels... Deducting inventory blocks...</p>
      </div>
    );
  }

  if (step === 'confirmation' && placedOrder) {
    return (
      <div className="max-w-xl mx-auto my-8">
        <div className="glass-panel border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col items-center text-center gap-6 bg-gradient-to-b from-slate-950 to-purple-950/20 shadow-2xl relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 h-1 w-24 bg-gradient-to-r from-emerald-400 to-cyan-500 rounded-full" />
          
          <CheckCircle2 className="h-16 w-16 text-emerald-400 animate-bounce" />
          
          <div>
            <h1 className="text-2xl font-black text-white uppercase tracking-wider">Purchase Clearance Complete</h1>
            <p className="text-xs text-slate-500 font-mono mt-1">Receipt ID: {placedOrder.id}</p>
          </div>

          <div className="w-full bg-slate-950/60 border border-slate-850 p-4 rounded-2xl text-left text-xs font-mono text-slate-350 flex flex-col gap-2">
            <div className="flex justify-between border-b border-slate-900 pb-2">
              <span className="font-bold text-slate-400">ITEM SUMMARY</span>
              <span className="font-bold text-slate-450">{placedOrder.items?.reduce((sum: number, i: any) => sum + i.quantity, 0)} units</span>
            </div>
            {placedOrder.items?.map((item: any) => (
              <div key={item.id} className="flex justify-between text-slate-300">
                <span>{item.name} x{item.quantity}</span>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div className="flex justify-between border-t border-slate-900 pt-2 font-bold text-sm text-cyan-400">
              <span>Neo Total Paid:</span>
              <span>${placedOrder.totalAmount}</span>
            </div>
          </div>

          <div className="flex flex-col gap-3 w-full">
            <Link
              href="/tracking"
              className="py-2.5 rounded-xl font-bold uppercase tracking-wider text-sm text-center cyber-button-purple"
            >
              Access Real-Time Tracking
            </Link>
            <Link
              href="/products"
              className="py-2.5 rounded-xl font-bold uppercase tracking-wider text-sm text-center cyber-button-outline"
            >
              Continue Browsing catalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* Left Column: Cart list or Shipping forms */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        {step === 'cart' ? (
          <div className="glass-panel border border-slate-800 rounded-3xl p-6 flex flex-col gap-4">
            <h2 className="text-xl font-black uppercase text-white tracking-wide flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-cyan-400" />
              Shopping Cartridge
            </h2>

            {cart.length === 0 ? (
              <div className="py-20 text-center text-slate-500 text-sm flex flex-col gap-4 items-center">
                <ShoppingBag className="h-12 w-12 text-slate-650 opacity-40" />
                <p>Your cart is empty. Teleport back to catalog to fill it.</p>
                <Link href="/products" className="px-4 py-2 rounded-lg text-xs font-bold cyber-button-cyan uppercase">
                  Find Products
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {cart.map(item => (
                  <div key={item.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/40 border border-slate-850">
                    <div className="flex gap-4 items-center">
                      <img src={item.imageUrl} alt={item.name} className="h-16 w-16 object-cover rounded-xl border border-slate-800" />
                      <div>
                        <h4 className="text-sm font-semibold text-white truncate max-w-[200px]">{item.name}</h4>
                        <p className="text-xs text-cyan-400 mt-0.5">${item.price}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 self-end sm:self-auto">
                      <div className="flex items-center border border-slate-850 bg-slate-950 rounded-lg p-1">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="px-2 py-0.5 text-slate-400 hover:text-white"
                        >
                          -
                        </button>
                        <span className="text-xs font-mono font-bold text-white w-6 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="px-2 py-0.5 text-slate-400 hover:text-white"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => {
                          removeFromCart(item.id);
                          addToast('Removed from cart', 'info');
                        }}
                        className="text-slate-500 hover:text-red-400 text-xs font-bold uppercase transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handlePaymentSubmit} className="glass-panel border border-slate-800 rounded-3xl p-6 flex flex-col gap-6">
            <h2 className="text-xl font-black uppercase text-white tracking-wide flex items-center gap-2 border-b border-slate-850 pb-3">
              <MapPin className="h-5 w-5 text-cyan-400" />
              Shipping and Payment Nodes
            </h2>

            {/* Address fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1 sm:col-span-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="John Doe"
                  className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-850 focus:outline-none focus:border-cyan-500 text-xs text-white"
                />
              </div>

              <div className="flex flex-col gap-1 sm:col-span-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-455">Delivery Address</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="128 Cyber Ave, Sector 7"
                  className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-850 focus:outline-none focus:border-cyan-500 text-xs text-white"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">City</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Neo-Seoul"
                  className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-850 focus:outline-none focus:border-cyan-500 text-xs text-white"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Postal Code</label>
                <input
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="94016"
                  className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-850 focus:outline-none focus:border-cyan-500 text-xs text-white"
                />
              </div>
            </div>

            {/* Payment fields */}
            <div className="border-t border-slate-850 pt-5 flex flex-col gap-4">
              <h3 className="text-sm font-bold uppercase text-white flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-purple-400" />
                Credit Card Terminal
              </h3>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Credit Card Number</label>
                <input
                  type="text"
                  maxLength={16}
                  required
                  placeholder="4000 1234 5678 9010"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ''))}
                  className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-850 focus:outline-none focus:border-purple-500 text-xs text-white tracking-widest font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Expiration Date</label>
                  <input
                    type="text"
                    maxLength={4}
                    required
                    placeholder="MMYY"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value.replace(/\D/g, ''))}
                    className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-850 focus:outline-none focus:border-purple-500 text-xs text-white font-mono"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">CVV Security Code</label>
                  <input
                    type="password"
                    maxLength={3}
                    required
                    placeholder="***"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
                    className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-850 focus:outline-none focus:border-purple-500 text-xs text-white font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Back button */}
            <button
              type="button"
              onClick={() => setStep('cart')}
              className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 hover:text-white mt-2 w-fit"
            >
              <ArrowLeft className="h-3 w-3" />
              Modify Shopping Cartridge
            </button>

            {/* Checkout submit button */}
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl font-bold uppercase tracking-wider text-sm text-center cyber-button-purple mt-2"
            >
              Clear Order Payments (${finalAmount})
            </button>
          </form>
        )}
      </div>

      {/* Right Column: Order Summary (Visible if cart is not empty) */}
      {cart.length > 0 && (
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="glass-panel border border-slate-800 rounded-3xl p-5 flex flex-col gap-5 bg-slate-950/20">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white border-b border-slate-800 pb-2">
              Billing Terminal
            </h3>

            {/* Pricing Details */}
            <div className="flex flex-col gap-2.5 text-xs text-slate-400 font-mono">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="text-white">${cartTotal}</span>
              </div>
              
              {/* Discount Code Form */}
              <form onSubmit={handleApplyCoupon} className="flex gap-2 my-1 border-y border-slate-900 py-3">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Promo Code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="w-full pl-7 pr-3 py-1.5 text-[10px] rounded bg-slate-950 border border-slate-850 focus:outline-none text-white font-mono"
                  />
                  <Ticket className="absolute left-2 top-2 h-3.5 w-3.5 text-slate-500" />
                </div>
                <button type="submit" className="px-2.5 py-1 text-[10px] font-bold rounded cyber-button-cyan uppercase">
                  Apply
                </button>
              </form>

              {discountPercent > 0 && (
                <div className="flex justify-between text-purple-400">
                  <span>Promo savings:</span>
                  <span>-${discountAmount}</span>
                </div>
              )}
              
              <div className="flex justify-between border-t border-slate-900 pt-2 text-sm font-bold">
                <span className="text-slate-350">Clearance Total:</span>
                <span className="text-cyan-400">${finalAmount}</span>
              </div>
            </div>

            {/* Next step button */}
            {step === 'cart' && (
              <button
                onClick={handleProceedToCheckout}
                className="w-full py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-center flex items-center justify-center gap-1.5 cyber-button-cyan"
              >
                <span>Authorize checkout</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

export default function CartPage() {
  return (
    <Suspense fallback={<div className="text-center py-20 text-slate-500">Querying cart matrices...</div>}>
      <CartContent />
    </Suspense>
  );
}
