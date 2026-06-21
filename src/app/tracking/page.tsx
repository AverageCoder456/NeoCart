'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Package, Clock, ShieldAlert, Sparkles, Truck, CheckCircle2, RotateCw } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';

interface Order {
  id: string;
  userId: string;
  items: any[];
  totalAmount: number;
  discountAmount: number;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered';
  shippingAddress: {
    fullName: string;
    address: string;
    city: string;
    postalCode: string;
    country: string;
  };
  createdAt: string;
  updatedAt: string;
}

export default function OrderTrackingPage() {
  const { user } = useAuth();
  const { addToast } = useUI();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = async (silent = false) => {
    if (!user) return;
    if (!silent) setLoading(true);
    else setRefreshing(true);
    
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        setOrders(data || []);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleManualRefresh = () => {
    fetchOrders(true);
    addToast('Re-syncing tracking matrix...', 'info');
  };

  // Status mapping to steps
  const statusSteps = [
    { label: 'Pending', desc: 'Awaiting clearance', icon: Clock },
    { label: 'Processing', desc: 'Assembling loadout', icon: Sparkles },
    { label: 'Shipped', desc: 'In teleport transit', icon: Truck },
    { label: 'Delivered', desc: 'Securely delivered', icon: CheckCircle2 }
  ];

  const getStatusIndex = (status: Order['status']) => {
    switch (status) {
      case 'Pending': return 0;
      case 'Processing': return 1;
      case 'Shipped': return 2;
      case 'Delivered': return 3;
      default: return 0;
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto my-12 text-center p-8 rounded-3xl glass-panel border border-dashed border-slate-800">
        <Package className="h-12 w-12 text-slate-650 opacity-40 mx-auto mb-4" />
        <h2 className="text-lg font-bold text-white uppercase tracking-wider mb-2">Clearance Required</h2>
        <p className="text-xs text-slate-500 mb-6">Please authenticate your user node to access the tracking console.</p>
        <Link href="/login" className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase cyber-button-cyan">
          Authenticate Now
        </Link>
      </div>
    );
  }

  if (loading) {
    return <div className="text-center py-20 text-slate-500 text-sm">Synchronizing orbital tracking nodes...</div>;
  }

  return (
    <div className="flex flex-col gap-6">
      
      {/* Title Header */}
      <div className="flex justify-between items-center border-b border-slate-800 pb-3">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-wider text-white flex items-center gap-2">
            <Package className="h-6 w-6 text-cyan-400" />
            Cargo Telemetry Tracker
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">Real-time status updates of your ordered cartridges.</p>
        </div>

        <button
          onClick={handleManualRefresh}
          disabled={refreshing}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border border-slate-800 bg-slate-950/40 text-slate-400 hover:text-white transition-colors"
          title="Force telemetry sync"
        >
          <RotateCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Sync Status</span>
        </button>
      </div>

      {/* Orders List */}
      {orders.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-slate-800 rounded-3xl text-slate-500 text-sm flex flex-col gap-3 items-center justify-center">
          <Package className="h-12 w-12 text-slate-700 opacity-40" />
          <p>No telemetry files found. You haven&apos;t placed any orders yet.</p>
          <Link href="/products" className="px-4 py-2 rounded-lg text-xs font-bold cyber-button-purple uppercase">
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {orders.map((order) => {
            const currentStep = getStatusIndex(order.status);
            
            return (
              <div key={order.id} className="glass-panel border border-slate-800 rounded-3xl p-6 flex flex-col gap-6 bg-slate-950/20">
                {/* Order Top Panel */}
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-slate-850 pb-4">
                  <div className="flex flex-col gap-1 font-mono text-xs text-slate-400">
                    <div className="text-sm font-bold text-white uppercase">ORDER BLOCK: {order.id}</div>
                    <div>Sector Destination: {order.shippingAddress.city}, {order.shippingAddress.country}</div>
                    <div>Clearance Stamp: {new Date(order.createdAt).toLocaleString()}</div>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Total Value</span>
                    <span className="text-lg font-black text-cyan-400">${order.totalAmount}</span>
                  </div>
                </div>

                {/* Progress Status Bar Visual */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 relative">
                  
                  {/* Background connecting line (only on desktop md) */}
                  <div className="absolute top-9 left-6 right-6 h-0.5 bg-slate-900 border-t border-slate-850 hidden md:block" />
                  
                  {/* Glowing progress line */}
                  <div
                    className="absolute top-9 left-6 h-0.5 bg-gradient-to-r from-cyan-400 to-purple-500 transition-all duration-500 hidden md:block"
                    style={{
                      width: `${(currentStep / 3) * 94}%`,
                      boxShadow: '0 0 10px rgba(6, 182, 212, 0.4)'
                    }}
                  />

                  {statusSteps.map((step, index) => {
                    const StepIcon = step.icon;
                    const isActive = index <= currentStep;
                    const isCurrent = index === currentStep;

                    return (
                      <div key={step.label} className="flex flex-col items-center text-center relative z-10 gap-2">
                        {/* Glowing Circle Icon Container */}
                        <div
                          className={`h-11 w-11 rounded-full border flex items-center justify-center transition-all duration-500 ${
                            isCurrent
                              ? 'bg-cyan-950 border-cyan-400 text-cyan-300 scale-110 shadow-lg shadow-cyan-500/20'
                              : isActive
                              ? 'bg-purple-950 border-purple-500 text-purple-300'
                              : 'bg-slate-950 border-slate-850 text-slate-550'
                          }`}
                        >
                          <StepIcon className="h-5 w-5" />
                        </div>

                        {/* Labels */}
                        <div className="flex flex-col gap-0.5">
                          <span
                            className={`text-xs font-bold uppercase tracking-wide transition-colors duration-300 ${
                              isActive ? 'text-white' : 'text-slate-555'
                            }`}
                          >
                            {step.label}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono leading-none">
                            {step.desc}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Items Detail Accordion/Grid */}
                <div className="border-t border-slate-850 pt-4 mt-2">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Package Contents</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
                    {order.items?.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/40 border border-slate-850 text-xs">
                        <img src={item.imageUrl} alt={item.name} className="h-10 w-10 object-cover rounded-lg border border-slate-800" />
                        <div>
                          <div className="font-semibold text-white truncate max-w-[180px]">{item.name}</div>
                          <div className="text-slate-450 mt-0.5">Qty: {item.quantity} | Total: ${(item.price * item.quantity).toFixed(2)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
