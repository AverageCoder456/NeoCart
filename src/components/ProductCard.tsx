'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useUI } from '@/context/UIContext';
import { useAuth } from '@/context/AuthContext';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    description: string;
    price: number;
    discountPrice?: number;
    category: string;
    imageUrl: string;
    stock: number;
    rating: number;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { addToast } = useUI();
  const [inWishlist, setInWishlist] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const price = product.price;
  const discountPrice = product.discountPrice;
  const isOutOfStock = product.stock <= 0;

  // Check if item is in wishlist on mount
  useEffect(() => {
    if (!user) return;
    const checkWishlistStatus = async () => {
      try {
        const res = await fetch('/api/wishlist');
        if (res.ok) {
          const data = await res.json();
          const ids = data.wishlist.map((w: any) => w.id);
          setInWishlist(ids.includes(product.id));
        }
      } catch (err) {
        console.error('Error fetching wishlist status:', err);
      }
    };
    checkWishlistStatus();
  }, [user, product.id]);

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      addToast('Please login to add items to your wishlist', 'info');
      return;
    }

    setWishlistLoading(true);
    try {
      const res = await fetch('/api/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id }),
      });

      if (res.ok) {
        setInWishlist(!inWishlist);
        addToast(
          !inWishlist ? 'Saved to Wishlist' : 'Removed from Wishlist',
          'success'
        );
      } else {
        addToast('Failed to update wishlist', 'error');
      }
    } catch {
      addToast('Network error updating wishlist', 'error');
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isOutOfStock) return;
    
    const result = addToCart({
      id: product.id,
      name: product.name,
      price: discountPrice || price,
      imageUrl: product.imageUrl,
      stock: product.stock
    });

    if (result.success) {
      addToast(`Added ${product.name} to cart!`, 'success');
    } else {
      addToast(result.error || 'Failed to add to cart', 'error');
    }
  };

  return (
    <Link href={`/products/${product.id}`} className="group block">
      <div className="glass-panel-glow border border-slate-800 rounded-2xl overflow-hidden flex flex-col h-full bg-slate-900/40 relative">
        
        {/* Wishlist Button Overlay */}
        <button
          onClick={handleToggleWishlist}
          disabled={wishlistLoading}
          className={`absolute top-3 right-3 z-10 p-2 rounded-full border backdrop-blur-md transition-all duration-300 ${
            inWishlist
              ? 'bg-purple-950/80 border-purple-500/50 text-purple-400 scale-110'
              : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
          }`}
        >
          <Heart className="h-4 w-4" fill={inWishlist ? 'currentColor' : 'none'} />
        </button>

        {/* Product Image Section */}
        <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {discountPrice && (
            <span className="absolute bottom-2 left-2 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-pink-600 text-white shadow-lg">
              SALE
            </span>
          )}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-slate-950/70 flex items-center justify-center">
              <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider rounded border border-red-500 bg-red-950/80 text-red-200">
                Out of Stock
              </span>
            </div>
          )}
        </div>

        {/* Product Details Section */}
        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
              {product.category}
            </span>
            <h3 className="font-semibold text-sm text-white mt-1 group-hover:text-cyan-400 transition-colors line-clamp-1">
              {product.name}
            </h3>
            <p className="text-xs text-slate-400 mt-1 line-clamp-2">
              {product.description}
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-slate-800/80 pt-3">
            <div className="flex flex-col">
              {discountPrice ? (
                <div className="flex items-baseline gap-1.5">
                  <span className="text-sm font-bold text-cyan-400">${discountPrice}</span>
                  <span className="text-xs text-slate-500 line-through">${price}</span>
                </div>
              ) : (
                <span className="text-sm font-bold text-white">${price}</span>
              )}
              {/* Rating badge */}
              <div className="flex items-center gap-1 mt-1">
                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                <span className="text-[10px] font-bold text-slate-300 font-mono">{product.rating}</span>
              </div>
            </div>

            {/* Quick Add Button */}
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`p-2 rounded-lg border transition-all duration-300 ${
                isOutOfStock
                  ? 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                  : 'bg-cyan-950/30 border-cyan-500/20 text-cyan-400 hover:bg-cyan-500 hover:text-slate-950 hover:border-cyan-400'
              }`}
              title="Add to Cart"
            >
              <ShoppingCart className="h-4 w-4" />
            </button>
          </div>
        </div>

      </div>
    </Link>
  );
}
