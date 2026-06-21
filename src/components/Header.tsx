'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ShoppingCart, Bell, Sun, Moon, User, Search, LogOut, LayoutDashboard, Heart } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useUI } from '@/context/UIContext';
import CartSidebar from './CartSidebar';
import NotificationPanel from './NotificationPanel';

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const { darkMode, toggleDarkMode, addToast } = useUI();

  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const suggestionRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close menus when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch search suggestions
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const delayDebounce = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?search=${encodeURIComponent(searchQuery)}&limit=5`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.products || []);
        }
      } catch (err) {
        console.error('Error fetching search suggestions:', err);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowSuggestions(false);
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleSuggestionClick = (prodId: string) => {
    setShowSuggestions(false);
    setSearchQuery('');
    router.push(`/products?id=${prodId}`);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full glass-panel border-b border-white/5 backdrop-blur-md px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-1.5 group">
            <span className="text-2xl font-black tracking-wider bg-gradient-to-r from-purple-500 via-cyan-400 to-pink-500 bg-clip-text text-transparent group-hover:scale-105 transition-transform duration-300">
              NEO<span className="font-light">CART</span>
            </span>
            <div className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse-glow" />
          </Link>

          {/* Search Bar with Suggestions */}
          <div ref={suggestionRef} className="flex-1 max-w-md relative hidden sm:block">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                placeholder="Search futuristic products..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                className="w-full pl-10 pr-4 py-1.5 rounded-full bg-slate-900/60 border border-slate-800 focus:outline-none focus:border-cyan-500 text-sm transition-all duration-300"
              />
              <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
            </form>

            {/* Dropdown Suggestions */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900/95 border border-slate-800 rounded-xl shadow-2xl backdrop-blur-lg overflow-hidden z-50">
                {suggestions.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => handleSuggestionClick(p.id)}
                    className="flex items-center gap-3 px-4 py-2 hover:bg-white/5 cursor-pointer transition-colors duration-200"
                  >
                    <img src={p.imageUrl} alt={p.name} className="h-8 w-8 object-cover rounded bg-slate-800" />
                    <div>
                      <div className="text-sm font-semibold text-white">{p.name}</div>
                      <div className="text-xs text-cyan-400">${p.discountPrice || p.price}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Navigation Items & Icons */}
          <div className="flex items-center gap-3 md:gap-5">
            {/* Theme Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-full hover:bg-white/5 text-slate-300 hover:text-white transition-colors duration-200"
              title="Toggle theme"
            >
              {darkMode ? <Sun className="h-5 w-5 text-yellow-400" /> : <Moon className="h-5 w-5" />}
            </button>

            {/* Wishlist Link */}
            {user && (
              <Link
                href="/products?wishlist=true"
                className="p-2 rounded-full hover:bg-white/5 text-slate-300 hover:text-white transition-colors duration-200 relative"
                title="Wishlist"
              >
                <Heart className="h-5 w-5" />
              </Link>
            )}

            {/* Notifications Button */}
            <button
              onClick={() => {
                setNotifOpen(!notifOpen);
                setCartOpen(false);
                setProfileOpen(false);
              }}
              className="p-2 rounded-full hover:bg-white/5 text-slate-300 hover:text-white transition-colors duration-200 relative"
              title="Notifications"
            >
              <Bell className="h-5 w-5" />
              {user && (
                <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-purple-500 animate-pulse-glow" />
              )}
            </button>

            {/* Cart Button */}
            <button
              onClick={() => {
                setCartOpen(!cartOpen);
                setNotifOpen(false);
                setProfileOpen(false);
              }}
              className="p-2 rounded-full hover:bg-white/5 text-slate-300 hover:text-white transition-colors duration-200 relative"
              title="Cart"
            >
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center border border-slate-950">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Profile Dropdown */}
            <div ref={profileRef} className="relative">
              <button
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setCartOpen(false);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-1 p-1 rounded-full hover:bg-white/5 text-slate-300 hover:text-white transition-colors duration-200"
                title="Profile"
              >
                <div className="h-7 w-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden">
                  {user ? (
                    <span className="text-xs font-bold text-cyan-400">{user.username.substring(0, 2).toUpperCase()}</span>
                  ) : (
                    <User className="h-4 w-4" />
                  )}
                </div>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden py-1 z-50">
                  {user ? (
                    <>
                      <div className="px-4 py-2 border-b border-slate-800">
                        <div className="text-sm font-semibold text-white truncate">{user.username}</div>
                        <div className="text-xs text-slate-400 truncate">{user.email}</div>
                        <span className="inline-block mt-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-900/50 text-purple-300 border border-purple-800">
                          {user.role.toUpperCase()}
                        </span>
                      </div>
                      
                      {user.role === 'admin' && (
                        <Link
                          href="/admin"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
                        >
                          <LayoutDashboard className="h-4 w-4" />
                          Admin Console
                        </Link>
                      )}
                      
                      <Link
                        href="/tracking"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
                      >
                        <ShoppingCart className="h-4 w-4" />
                        My Orders
                      </Link>

                      <button
                        onClick={() => {
                          setProfileOpen(false);
                          logout();
                          addToast('Logged out successfully', 'info');
                        }}
                        className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-white/5 transition-colors"
                      >
                        <LogOut className="h-4 w-4" />
                        Log Out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        onClick={() => setProfileOpen(false)}
                        className="block px-4 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
                      >
                        Sign In / Register
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Cart Sidebar Panel */}
      <CartSidebar isOpen={cartOpen} onClose={() => setCartOpen(false)} />

      {/* Notification Dropdown Panel */}
      <NotificationPanel isOpen={notifOpen} onClose={() => setNotifOpen(false)} />
    </>
  );
}
