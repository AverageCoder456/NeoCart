'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Star, Heart, ArrowLeft, Send, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useUI } from '@/context/UIContext';
import { useAuth } from '@/context/AuthContext';

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { addToast } = useUI();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [inWishlist, setInWishlist] = useState(false);
  
  // Review form states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Fetch product data and check wishlist
  const fetchProduct = async () => {
    try {
      const res = await fetch(`/api/products/${id}`);
      if (res.ok) {
        const data = await res.json();
        setProduct(data);
        
        // Track recently viewed product in localStorage
        trackRecentlyViewed(data.id);
      } else {
        addToast('Product not found', 'error');
        router.push('/products');
      }
    } catch (err) {
      console.error('Error fetching product:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProduct();
  }, [id]);

  useEffect(() => {
    if (!user || !product) return;
    const fetchWishlist = async () => {
      try {
        const res = await fetch('/api/wishlist');
        if (res.ok) {
          const data = await res.json();
          const ids = data.wishlist.map((w: any) => w.id);
          setInWishlist(ids.includes(product.id));
        }
      } catch (err) {
        console.error('Error checking wishlist:', err);
      }
    };
    fetchWishlist();
  }, [user, product]);

  // Track product in localStorage (max 5 items, no duplicates)
  const trackRecentlyViewed = (prodId: string) => {
    try {
      const localViewed = localStorage.getItem('neocart_viewed');
      let viewedList: string[] = localViewed ? JSON.parse(localViewed) : [];
      
      // Filter out if already exists, and push to front
      viewedList = viewedList.filter(item => item !== prodId);
      viewedList.unshift(prodId);
      
      // Limit to 5
      if (viewedList.length > 5) {
        viewedList = viewedList.slice(0, 5);
      }
      
      localStorage.setItem('neocart_viewed', JSON.stringify(viewedList));
    } catch (err) {
      console.error('Failed to save recently viewed product:', err);
    }
  };

  const handleToggleWishlist = async () => {
    if (!user) {
      addToast('Please login to bookmark items', 'info');
      return;
    }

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
      }
    } catch {
      addToast('Failed to update wishlist', 'error');
    }
  };

  const handleAddToCart = () => {
    if (!product || product.stock <= 0) return;

    const result = addToCart({
      id: product.id,
      name: product.name,
      price: product.discountPrice || product.price,
      imageUrl: product.imageUrl,
      stock: product.stock
    }, qty);

    if (result.success) {
      addToast(`Added ${qty} ${product.name} to cart!`, 'success');
    } else {
      addToast(result.error || 'Quantity limit reached', 'error');
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${product.id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, comment }),
      });

      if (res.ok) {
        addToast('Review submitted successfully!', 'success');
        setComment('');
        setRating(5);
        // Refresh product page info
        await fetchProduct();
      } else {
        const data = await res.json();
        addToast(data.error || 'Failed to submit review', 'error');
      }
    } catch {
      addToast('Network error submitting review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-slate-500 text-sm">Querying item specifications...</div>;
  }

  if (!product) {
    return <div className="text-center py-20 text-slate-500 text-sm font-semibold">Product not found.</div>;
  }

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock < 10;

  return (
    <div className="flex flex-col gap-8">
      {/* Back Button */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white uppercase tracking-wider w-fit"
      >
        <ArrowLeft className="h-4 w-4" />
        Return to Grid
      </button>

      {/* Main product card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Left Image aspect ratio */}
        <div className="rounded-3xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center relative aspect-square md:aspect-auto md:h-[450px]">
          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
          
          <button
            onClick={handleToggleWishlist}
            className={`absolute top-4 right-4 p-3 rounded-full border backdrop-blur-md transition-all duration-300 ${
              inWishlist
                ? 'bg-purple-950/80 border-purple-500/50 text-purple-400 scale-110'
                : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Heart className="h-5 w-5" fill={inWishlist ? 'currentColor' : 'none'} />
          </button>
        </div>

        {/* Right Info Section */}
        <div className="flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-4">
            <div>
              <span className="px-2.5 py-1 rounded-md text-[10px] uppercase font-bold tracking-wider bg-slate-900 border border-slate-800 text-slate-400">
                {product.category}
              </span>
              <h1 className="text-3xl font-black text-white uppercase tracking-wide mt-2">{product.name}</h1>
              
              {/* Stars rating */}
              <div className="flex items-center gap-1.5 mt-2">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`h-4 w-4 ${
                        s <= Math.round(product.rating)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-slate-700'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-mono font-bold text-slate-300">
                  {product.rating} / 5.0 ({product.reviews?.length || 0} reviews)
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-400 leading-relaxed">{product.description}</p>

            {/* Stock status indicator */}
            <div className="mt-2">
              {isOutOfStock ? (
                <div className="flex items-center gap-2 p-3 rounded-xl border border-red-500/30 bg-red-950/20 text-red-400 text-xs font-mono">
                  <ShieldAlert className="h-4.5 w-4.5 text-red-500 shrink-0" />
                  <span>CRITICAL ERROR: Item stock depleted in local logistics node. Purchases locked.</span>
                </div>
              ) : isLowStock ? (
                <div className="flex items-center gap-2 p-3 rounded-xl border border-amber-500/30 bg-amber-950/20 text-amber-400 text-xs font-mono">
                  <ShieldAlert className="h-4.5 w-4.5 text-amber-500 shrink-0" />
                  <span>ALERT: Low stock detected. Only {product.stock} units remain in storage bank!</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 p-3 rounded-xl border border-emerald-500/20 bg-emerald-950/10 text-emerald-400 text-xs font-mono">
                  <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500 shrink-0" />
                  <span>Item online. Stock clearance optimal: {product.stock} units available.</span>
                </div>
              )}
            </div>
          </div>

          {/* Pricing & Add to Cart panel */}
          <div className="p-5 rounded-2xl bg-slate-950/30 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Purchase Price</span>
              {product.discountPrice ? (
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-2xl font-black text-cyan-400">${product.discountPrice}</span>
                  <span className="text-sm text-slate-500 line-through">${product.price}</span>
                </div>
              ) : (
                <span className="text-2xl font-black text-white mt-0.5">${product.price}</span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {/* Qty selector */}
              {!isOutOfStock && (
                <div className="flex items-center border border-slate-800 bg-slate-950 rounded-lg p-1">
                  <button
                    onClick={() => setQty(prev => Math.max(1, prev - 1))}
                    className="px-2.5 py-1 text-slate-405 hover:text-white"
                  >
                    -
                  </button>
                  <span className="text-sm font-mono font-bold text-white w-6 text-center">{qty}</span>
                  <button
                    onClick={() => setQty(prev => Math.min(product.stock, prev + 1))}
                    className="px-2.5 py-1 text-slate-405 hover:text-white"
                  >
                    +
                  </button>
                </div>
              )}

              {/* Add to Cart button */}
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className={`flex-1 sm:flex-initial px-6 py-2.5 rounded-xl font-bold uppercase tracking-wider flex items-center justify-center gap-2 ${
                  isOutOfStock
                    ? 'bg-slate-900 border border-slate-800 text-slate-600 cursor-not-allowed'
                    : 'cyber-button-purple'
                }`}
              >
                <ShoppingCart className="h-4.5 w-4.5" />
                <span>Add to Cart</span>
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Reviews section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-slate-850 pt-8">
        {/* Left Column: Review Form */}
        <div className="md:col-span-1 flex flex-col gap-4">
          <h2 className="text-lg font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-purple-400 animate-pulse" />
            Add Telemetry Review
          </h2>
          
          {user ? (
            <form onSubmit={handleAddReview} className="flex flex-col gap-3 p-4 rounded-2xl bg-slate-950/20 border border-slate-850">
              <div className="flex flex-col gap-1">
                <label className="text-xs text-slate-450 uppercase font-bold font-mono">Rating Metric</label>
                <select
                  value={rating}
                  onChange={(e) => setRating(parseInt(e.target.value))}
                  className="bg-slate-900 border border-slate-800 rounded-md p-1.5 text-xs text-white focus:outline-none cursor-pointer"
                >
                  <option value={5}>5 Stars - Optimal Performance</option>
                  <option value={4}>4 Stars - High Efficiency</option>
                  <option value={3}>3 Stars - Standard Function</option>
                  <option value={2}>2 Stars - Underperforming</option>
                  <option value={1}>1 Star - Faulty Core</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs text-slate-450 uppercase font-bold font-mono">Customer Logs</label>
                <textarea
                  placeholder="Share feedback on product specs..."
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                  className="w-full p-2.5 text-xs rounded-md bg-slate-900 border border-slate-800 focus:outline-none text-white resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="py-2 rounded-lg text-xs font-bold uppercase tracking-wider cyber-button-cyan flex items-center justify-center gap-1.5"
              >
                <Send className="h-3 w-3" />
                <span>Submit Logs</span>
              </button>
            </form>
          ) : (
            <div className="p-5 rounded-2xl border border-dashed border-slate-800 text-center text-xs text-slate-500">
              Please <Link href="/login" className="text-cyan-400 hover:underline">authenticate</Link> your node to submit feedback reviews.
            </div>
          )}
        </div>

        {/* Right Columns: Review list */}
        <div className="md:col-span-2 flex flex-col gap-4">
          <h2 className="text-lg font-bold text-white uppercase tracking-wider">Customer Experience Logs</h2>
          
          <div className="flex flex-col gap-3">
            {!product.reviews || product.reviews.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500 border border-slate-850 rounded-2xl">
                No telemetry logs submitted for this product code.
              </div>
            ) : (
              product.reviews.map((rev: any, index: number) => (
                <div key={index} className="p-4 rounded-2xl bg-slate-900/30 border border-slate-850 flex flex-col gap-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-white">{rev.username}</span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  
                  {/* review stars */}
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`h-3 w-3 ${
                          s <= rev.rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-800'
                        }`}
                      />
                    ))}
                  </div>

                  <p className="text-xs text-slate-350 leading-relaxed mt-1">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
