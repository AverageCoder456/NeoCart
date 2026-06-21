'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles, ShoppingBag, Shield, Clock, TrendingUp } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { useUI } from '@/context/UIContext';
import { useAuth } from '@/context/AuthContext';

export default function HomePage() {
  const { user } = useAuth();
  const { addToast } = useUI();
  
  const [deal, setDeal] = useState<any>(null);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loadingDeal, setLoadingDeal] = useState(true);
  const [loadingRecs, setLoadingRecs] = useState(true);
  const [timeLeft, setTimeLeft] = useState('');

  // Daily Countdown Timer for Deal of the Day
  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      const diff = tomorrow.getTime() - now.getTime();
      
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      
      setTimeLeft(
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      );
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch Deal of the Day and Recommendations
  useEffect(() => {
    const fetchData = async () => {
      // 1. Fetch Deal of the Day
      try {
        const res = await fetch('/api/deal-of-the-day');
        if (res.ok) {
          const data = await res.json();
          setDeal(data);
        }
      } catch (err) {
        console.error('Error fetching deal of the day:', err);
      } finally {
        setLoadingDeal(false);
      }

      // 2. Fetch Recommendations (with recently viewed fallback from local storage)
      try {
        const localViewed = localStorage.getItem('neocart_viewed');
        const viewedIds = localViewed ? JSON.parse(localViewed) : [];
        const viewedQuery = viewedIds.length ? `?recentlyViewed=${viewedIds.join(',')}` : '';

        const res = await fetch(`/api/recommendations${viewedQuery}`);
        if (res.ok) {
          const data = await res.json();
          setRecommendations(data || []);
        }
      } catch (err) {
        console.error('Error fetching recommendations:', err);
      } finally {
        setLoadingRecs(false);
      }
    };

    fetchData();
  }, [user]);

  const categories = [
    { name: 'Electronics', desc: 'Quantum Devices', icon: '⚡' },
    { name: 'Gaming', desc: 'Haptic Systems', icon: '🎮' },
    { name: 'Fashion', desc: 'Fiber Optics', icon: '🧥' },
    { name: 'Home', desc: 'Levitating Lights', icon: '🏠' },
    { name: 'Books', desc: 'Future Tech Lore', icon: '📚' }
  ];

  return (
    <div className="flex flex-col gap-10">
      {/* 1. Futuristic Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden glass-panel-glow border border-purple-500/20 p-8 sm:p-12 md:p-16 flex flex-col gap-6 md:max-w-none text-left bg-gradient-to-br from-slate-950 via-purple-950/20 to-cyan-950/20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-500/10 via-transparent to-transparent pointer-events-none" />
        
        <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-cyan-500/20 bg-cyan-950/30 text-cyan-400 text-xs font-semibold w-fit animate-pulse-glow">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Next-Generation Personalized Shopping</span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-white leading-tight">
          Welcome to the <br />
          <span className="bg-gradient-to-r from-purple-400 via-pink-500 to-cyan-400 bg-clip-text text-transparent">
            NeoCart Ecosystem
          </span>
        </h1>

        <p className="text-sm sm:text-base text-slate-400 max-w-xl leading-relaxed">
          NeoCart uses state-of-the-art predictive algorithms to customize your portal feed. Unlock neon-clad technology, cyber-garments, and smart-living devices optimized for your cybernetic life.
        </p>

        <div className="flex flex-wrap gap-4 mt-2">
          <Link href="/products" className="px-6 py-2.5 rounded-xl text-sm font-bold cyber-button-purple flex items-center gap-2">
            Explore Interface
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/products?category=Gaming" className="px-6 py-2.5 rounded-xl text-sm font-bold cyber-button-outline">
            Equip Loadout
          </Link>
        </div>
      </section>

      {/* 2. Deal of the Day & Category Quick Filters Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Deal of the Day */}
        <div className="lg:col-span-2 glass-panel border border-slate-800 rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden bg-gradient-to-r from-slate-950 to-purple-950/30">
          <div className="absolute top-0 right-0 h-32 w-32 bg-purple-500/10 blur-3xl rounded-full pointer-events-none" />
          
          <div>
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-white tracking-wide uppercase flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-pink-500 animate-pulse" />
                Deal of the Day
              </h2>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-slate-900 border border-slate-800 font-mono text-xs text-pink-400 font-bold" title="Resets in">
                <Clock className="h-3.5 w-3.5 text-pink-500" />
                <span>{timeLeft || '00:00:00'}</span>
              </div>
            </div>

            {loadingDeal ? (
              <div className="py-12 text-center text-xs text-slate-500">Querying deal matrix...</div>
            ) : deal ? (
              <Link href={`/products/${deal.id}`} className="group flex flex-col md:flex-row gap-6 mt-6">
                <div className="w-full md:w-1/3 aspect-video md:aspect-square overflow-hidden rounded-xl bg-slate-950 border border-slate-800">
                  <img src={deal.imageUrl} alt={deal.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">{deal.category}</span>
                    <h3 className="text-xl font-bold text-white mt-1 group-hover:text-cyan-400 transition-colors">{deal.name}</h3>
                    <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed">{deal.description}</p>
                  </div>
                  <div className="mt-4 flex items-baseline gap-3">
                    <span className="text-2xl font-black text-cyan-400">${deal.discountPrice || deal.price}</span>
                    {deal.discountPrice && (
                      <>
                        <span className="text-sm text-slate-500 line-through">${deal.price}</span>
                        <span className="text-xs text-pink-500 font-bold px-2 py-0.5 rounded bg-pink-950/40 border border-pink-850">
                          Save 20%
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </Link>
            ) : (
              <div className="py-12 text-center text-xs text-slate-500">No deals active today.</div>
            )}
          </div>
        </div>

        {/* Categories Shortcut */}
        <div className="glass-panel border border-slate-800 rounded-3xl p-6 flex flex-col">
          <h2 className="text-lg font-bold text-white tracking-wide uppercase border-b border-slate-800 pb-3 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-cyan-400" />
            Core Nodes
          </h2>
          <div className="flex-1 grid grid-cols-1 gap-2 mt-4 overflow-y-auto">
            {categories.map((c) => (
              <Link
                key={c.name}
                href={`/products?category=${c.name}`}
                className="flex items-center justify-between p-2.5 rounded-xl border border-slate-900 bg-slate-950/40 hover:bg-white/5 hover:border-slate-800 transition-all duration-300 group"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{c.icon}</span>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors">{c.name}</div>
                    <div className="text-[10px] text-slate-500">{c.desc}</div>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-600 group-hover:text-white transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Personalized Recommendation System */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-xl font-extrabold text-white tracking-wide uppercase flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-400" />
              Algorithmic Recommendations
            </h2>
            <p className="text-xs text-slate-500 mt-1">Recommended based on your browsing pattern and category preferences.</p>
          </div>
          <Link href="/products" className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 group">
            Browse All Catalog
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {loadingRecs ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="h-64 rounded-2xl bg-slate-900/40 border border-slate-850 animate-pulse" />
            ))}
          </div>
        ) : recommendations.length === 0 ? (
          <div className="py-20 border border-dashed border-slate-800 rounded-2xl text-center text-slate-500 text-sm">
            Catalog is empty. Add items to database to see recommendation logs.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {recommendations.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* 4. Trust Banner */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-slate-800/40 pt-10">
        <div className="flex gap-4 items-start p-4 rounded-2xl bg-slate-950/20 border border-slate-900">
          <div className="p-3 bg-purple-950/50 border border-purple-800 rounded-xl text-purple-400">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Quantum Encryption</h4>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">All order files are secured with military grade multi-state security keys.</p>
          </div>
        </div>

        <div className="flex gap-4 items-start p-4 rounded-2xl bg-slate-950/20 border border-slate-900">
          <div className="p-3 bg-cyan-950/50 border border-cyan-800 rounded-xl text-cyan-400">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Instant Teleport-Shipping</h4>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">Automatic processing guarantees immediate packaging and instant tracking status.</p>
          </div>
        </div>

        <div className="flex gap-4 items-start p-4 rounded-2xl bg-slate-950/20 border border-slate-900">
          <div className="p-3 bg-pink-950/50 border border-pink-850 rounded-xl text-pink-400">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Infinite Inventory</h4>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">Dynamic stock allocations automatically alerts administrators on low values.</p>
          </div>
        </div>
      </section>

    </div>
  );
}
