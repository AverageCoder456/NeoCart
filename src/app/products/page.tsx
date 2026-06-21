'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { SlidersHorizontal, ArrowUpDown, ChevronLeft, ChevronRight, X, Heart } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { useUI } from '@/context/UIContext';
import { useAuth } from '@/context/AuthContext';

function ProductsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { addToast } = useUI();

  // Search parameters from URL
  const querySearch = searchParams.get('search') || '';
  const queryCategory = searchParams.get('category') || 'All';
  const querySort = searchParams.get('sortBy') || 'newest';
  const queryPage = parseInt(searchParams.get('page') || '1');
  const queryWishlist = searchParams.get('wishlist') === 'true';

  const [products, setProducts] = useState<any[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Local filter states
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [searchVal, setSearchVal] = useState(querySearch);

  const categories = ['All', 'Electronics', 'Gaming', 'Fashion', 'Home', 'Books'];

  useEffect(() => {
    setSearchVal(querySearch);
  }, [querySearch]);

  // Fetch products based on URL params
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        if (queryWishlist) {
          // Fetch wishlist items
          const res = await fetch('/api/wishlist');
          if (res.ok) {
            const data = await res.json();
            setProducts(data.wishlist || []);
            setTotalCount(data.wishlist?.length || 0);
            setTotalPages(1);
          }
        } else {
          // Fetch standard catalog
          const minPriceQuery = minPrice ? `&minPrice=${minPrice}` : '';
          const maxPriceQuery = maxPrice ? `&maxPrice=${maxPrice}` : '';
          const searchParam = querySearch ? `&search=${encodeURIComponent(querySearch)}` : '';
          const catParam = queryCategory && queryCategory !== 'All' ? `&category=${encodeURIComponent(queryCategory)}` : '';
          
          const url = `/api/products?sortBy=${querySort}&page=${queryPage}&limit=8${searchParam}${catParam}${minPriceQuery}${maxPriceQuery}`;
          const res = await fetch(url);
          if (res.ok) {
            const data = await res.json();
            setProducts(data.products || []);
            setTotalPages(data.pages || 1);
            setTotalCount(data.total || 0);
          }
        }
      } catch (err) {
        console.error('Failed to load products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [querySearch, queryCategory, querySort, queryPage, queryWishlist, minPrice, maxPrice]);

  const updateURL = (params: { [key: string]: string | number | boolean | null }) => {
    const nextParams = new URLSearchParams(searchParams.toString());
    
    Object.keys(params).forEach(key => {
      const val = params[key];
      if (val === null || val === '') {
        nextParams.delete(key);
      } else {
        nextParams.set(key, String(val));
      }
    });

    router.push(`/products?${nextParams.toString()}`);
  };

  const handleCategorySelect = (cat: string) => {
    updateURL({ category: cat, page: 1, wishlist: null });
  };

  const handleSortSelect = (sort: string) => {
    updateURL({ sortBy: sort, page: 1 });
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      updateURL({ page: newPage });
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateURL({ search: searchVal || null, page: 1 });
  };

  const clearFilters = () => {
    setMinPrice('');
    setMaxPrice('');
    setSearchVal('');
    router.push('/products');
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-800 pb-3">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-wider text-white flex items-center gap-2">
            {queryWishlist ? (
              <>
                <Heart className="h-5 w-5 text-purple-400 fill-purple-400" />
                Wishlist Storage
              </>
            ) : (
              <>
                <SlidersHorizontal className="h-5 w-5 text-cyan-400" />
                NeoCatalog
              </>
            )}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {queryWishlist
              ? 'Your bookmarked cyber-gear items.'
              : `Found ${totalCount} cybernetic products matching criteria.`}
          </p>
        </div>

        {queryWishlist && (
          <button
            onClick={() => router.push('/products')}
            className="text-xs font-bold text-cyan-400 hover:underline"
          >
            Back to Catalog
          </button>
        )}
      </div>

      {/* Main Container */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Filters Sidebar (Hidden on wishlist view) */}
        {!queryWishlist && (
          <div className="md:col-span-1 flex flex-col gap-5 p-5 rounded-2xl glass-panel border border-slate-800 bg-slate-950/20 h-fit">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-350 flex items-center gap-1.5">
                Refinement Matrix
              </h3>
              <button onClick={clearFilters} className="text-[10px] text-red-400 hover:text-red-300 font-bold uppercase">
                Reset
              </button>
            </div>

            {/* Search filter in sidebar (mobile search shortcut) */}
            <form onSubmit={handleSearchSubmit} className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Query Filter</label>
              <input
                type="text"
                placeholder="Product title..."
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-md bg-slate-900 border border-slate-800 focus:outline-none focus:border-cyan-500 text-white"
              />
            </form>

            {/* Category selection */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Sector Node</label>
              <div className="flex flex-col gap-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => handleCategorySelect(cat)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors duration-200 ${
                      queryCategory === cat
                        ? 'bg-cyan-950/40 text-cyan-400 font-bold border border-cyan-800/40'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white border border-transparent'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Price range filters */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Price Limits ($)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
                />
                <span className="text-slate-500 text-xs">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* Products Grid */}
        <div className={`flex flex-col gap-6 ${queryWishlist ? 'md:col-span-4' : 'md:col-span-3'}`}>
          {/* Top Sort Controls */}
          {!queryWishlist && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-950/20 border border-slate-800 text-xs">
              <div className="flex items-center gap-2 text-slate-400">
                <ArrowUpDown className="h-4 w-4 text-cyan-400" />
                <span>Sort priority:</span>
                <select
                  value={querySort}
                  onChange={(e) => handleSortSelect(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-md px-2.5 py-1 text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                >
                  <option value="newest">Latest Added</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Customer Rated</option>
                </select>
              </div>

              {querySearch && (
                <div className="flex items-center gap-2 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300">
                  <span>Search: &ldquo;{querySearch}&rdquo;</span>
                  <button onClick={() => updateURL({ search: null })} className="text-slate-500 hover:text-white">
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Grid list */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-72 rounded-2xl bg-slate-900/40 border border-slate-850 animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="py-24 border border-dashed border-slate-800 rounded-2xl text-center text-slate-500">
              No products match the selected telemetry settings.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {!queryWishlist && totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 border-t border-slate-900 pt-6">
              <button
                onClick={() => handlePageChange(queryPage - 1)}
                disabled={queryPage === 1}
                className="p-2 rounded-lg border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 bg-slate-950/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              
              <span className="text-xs font-mono text-slate-400">
                Sector <span className="text-white font-bold">{queryPage}</span> / {totalPages}
              </span>

              <button
                onClick={() => handlePageChange(queryPage + 1)}
                disabled={queryPage === totalPages}
                className="p-2 rounded-lg border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 bg-slate-950/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="text-center py-20 text-slate-500">Syncing database node...</div>}>
      <ProductsContent />
    </Suspense>
  );
}
