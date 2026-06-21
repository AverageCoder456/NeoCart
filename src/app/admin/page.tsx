'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LayoutDashboard, ShoppingCart, Users, Package, AlertTriangle, TrendingUp, Plus, Edit, Trash2, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';

export default function AdminConsolePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { addToast } = useUI();

  // Active admin tab: 'analytics' | 'products' | 'orders' | 'users'
  const [activeTab, setActiveTab] = useState<'analytics' | 'products' | 'orders' | 'users'>('analytics');

  // Stats & listings
  const [analytics, setAnalytics] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Edit / Add Product Form Modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null); // null if adding
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodDiscPrice, setProdDiscPrice] = useState('');
  const [prodCategory, setProdCategory] = useState('Electronics');
  const [prodImgUrl, setProdImgUrl] = useState('');
  const [prodStock, setProdStock] = useState('10');
  const [prodDeal, setProdDeal] = useState(false);

  const fetchAdminData = async () => {
    setLoadingData(true);
    try {
      // 1. Fetch analytics
      const anaRes = await fetch('/api/analytics');
      if (anaRes.ok) {
        const anaData = await anaRes.json();
        setAnalytics(anaData);
      }

      // 2. Fetch products
      const prodRes = await fetch('/api/products?limit=100');
      if (prodRes.ok) {
        const prodData = await prodRes.json();
        setProducts(prodData.products || []);
      }

      // 3. Fetch orders
      const ordRes = await fetch('/api/orders');
      if (ordRes.ok) {
        const ordData = await ordRes.json();
        setOrders(ordData || []);
      }

      // 4. Fetch users
      const usrRes = await fetch('/api/admin/users');
      if (usrRes.ok) {
        const usrData = await usrRes.json();
        setUsers(usrData || []);
      }
    } catch (err) {
      console.error('Failed to load admin telemetry:', err);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (!user || user.role !== 'admin') {
        addToast('Access Denied. Admins only.', 'error');
        router.push('/');
      } else {
        fetchAdminData();
      }
    }
  }, [user, authLoading]);

  // Product actions
  const openAddForm = () => {
    setEditingProduct(null);
    setProdName('');
    setProdDesc('');
    setProdPrice('');
    setProdDiscPrice('');
    setProdCategory('Electronics');
    setProdImgUrl('');
    setProdStock('10');
    setProdDeal(false);
    setFormOpen(true);
  };

  const openEditForm = (p: any) => {
    setEditingProduct(p);
    setProdName(p.name);
    setProdDesc(p.description);
    setProdPrice(p.price.toString());
    setProdDiscPrice(p.discountPrice ? p.discountPrice.toString() : '');
    setProdCategory(p.category);
    setProdImgUrl(p.imageUrl);
    setProdStock(p.stock.toString());
    setProdDeal(!!p.isDealOfTheDay);
    setFormOpen(true);
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName || !prodDesc || !prodPrice || !prodImgUrl || !prodStock) {
      addToast('Please fill in all product details', 'error');
      return;
    }

    const payload = {
      name: prodName,
      description: prodDesc,
      price: parseFloat(prodPrice),
      discountPrice: prodDiscPrice ? parseFloat(prodDiscPrice) : undefined,
      category: prodCategory,
      imageUrl: prodImgUrl,
      stock: parseInt(prodStock),
      isDealOfTheDay: prodDeal
    };

    try {
      let res;
      if (editingProduct) {
        // Edit product
        res = await fetch(`/api/products/${editingProduct.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        // Create product
        res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        addToast(editingProduct ? 'Product updated' : 'Product created', 'success');
        setFormOpen(false);
        fetchAdminData();
      } else {
        const errData = await res.json();
        addToast(errData.error || 'Operation failed', 'error');
      }
    } catch {
      addToast('Network error updating products', 'error');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        addToast('Product removed', 'success');
        fetchAdminData();
      } else {
        addToast('Failed to delete product', 'error');
      }
    } catch {
      addToast('Network error', 'error');
    }
  };

  // Order actions
  const handleStatusChange = async (orderId: string, status: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        addToast(`Order updated to: ${status}`, 'success');
        fetchAdminData();
      } else {
        addToast('Failed to update status', 'error');
      }
    } catch {
      addToast('Network error', 'error');
    }
  };

  // User actions
  const handleToggleUserStatus = async (userId: string) => {
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      if (res.ok) {
        addToast('User status modified successfully', 'success');
        fetchAdminData();
      } else {
        const data = await res.json();
        addToast(data.error || 'Failed to modify status', 'error');
      }
    } catch {
      addToast('Network error', 'error');
    }
  };

  if (authLoading || !user || user.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-slate-500 text-sm">
        Authenticating administrator tokens...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      
      {/* Console Header */}
      <div className="flex justify-between items-center border-b border-slate-800 pb-3">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-wider text-white flex items-center gap-2">
            <LayoutDashboard className="h-6 w-6 text-purple-400" />
            Administrative Command Terminal
          </h1>
          <p className="text-xs text-slate-505 mt-0.5">Manage users, inventories, orders, and review store performance.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-850 text-xs font-bold uppercase tracking-wider gap-2">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2 border-b-2 transition-colors ${
            activeTab === 'analytics' ? 'border-purple-500 text-purple-400 font-extrabold' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Telemetry Stats
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`px-4 py-2 border-b-2 transition-colors ${
            activeTab === 'products' ? 'border-purple-500 text-purple-400 font-extrabold' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Inventory Node
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2 border-b-2 transition-colors ${
            activeTab === 'orders' ? 'border-purple-500 text-purple-400 font-extrabold' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Order Logs ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 border-b-2 transition-colors ${
            activeTab === 'users' ? 'border-purple-500 text-purple-400 font-extrabold' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          User Nodes
        </button>
      </div>

      {/* Content views */}
      {loadingData ? (
        <div className="text-center py-20 text-slate-500 text-sm">Synchronizing terminal database...</div>
      ) : (
        <div className="flex flex-col gap-6">
          
          {/* TAB 1: ANALYTICS TELEMETRY */}
          {activeTab === 'analytics' && analytics && (
            <div className="flex flex-col gap-6">
              {/* Stat cards grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/30 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider font-mono">Gross Sales</span>
                    <h3 className="text-xl font-black text-cyan-400 mt-1">${analytics.totalSales}</h3>
                  </div>
                  <TrendingUp className="h-7 w-7 text-cyan-500 opacity-80" />
                </div>
                <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/30 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider font-mono">Order Dispatches</span>
                    <h3 className="text-xl font-black text-purple-400 mt-1">{analytics.totalOrdersCount}</h3>
                  </div>
                  <ShoppingCart className="h-7 w-7 text-purple-500 opacity-80" />
                </div>
                <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/30 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider font-mono">Active Users</span>
                    <h3 className="text-xl font-black text-white mt-1">{analytics.totalUsers}</h3>
                  </div>
                  <Users className="h-7 w-7 text-slate-400 opacity-80" />
                </div>
                <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/30 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider font-mono">Catalog Items</span>
                    <h3 className="text-xl font-black text-pink-400 mt-1">{analytics.totalProductsCount}</h3>
                  </div>
                  <Package className="h-7 w-7 text-pink-500 opacity-80" />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Most Sold Table */}
                <div className="lg:col-span-2 p-5 rounded-2xl border border-slate-800 bg-slate-950/20 flex flex-col gap-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">Top Sales Telemetry</h3>
                  <div className="overflow-x-auto text-xs font-mono">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-slate-900 text-slate-500">
                          <th className="pb-2">Product Name</th>
                          <th className="pb-2 text-right">Units Sold</th>
                          <th className="pb-2 text-right">Gross Value</th>
                        </tr>
                      </thead>
                      <tbody>
                        {analytics.mostSoldProducts?.map((item: any) => (
                          <tr key={item.id} className="border-b border-slate-900/50 text-slate-300">
                            <td className="py-2.5 font-sans font-semibold text-white">{item.name}</td>
                            <td className="py-2.5 text-right font-bold">{item.qty} units</td>
                            <td className="py-2.5 text-right text-cyan-400 font-bold">${item.sales.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Low Stock Alerter */}
                <div className="p-5 rounded-2xl border border-slate-800 bg-slate-950/20 flex flex-col gap-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5 text-amber-400">
                    <AlertTriangle className="h-4 w-4" />
                    Storage Alerts
                  </h3>
                  <div className="flex-1 flex flex-col gap-2 overflow-y-auto max-h-[200px]">
                    {analytics.lowStockProducts?.length === 0 ? (
                      <div className="text-center text-xs text-slate-600 py-10">No stock depletion warnings.</div>
                    ) : (
                      analytics.lowStockProducts?.map((item: any) => (
                        <div key={item.id} className="flex justify-between items-center p-2 rounded bg-amber-950/15 border border-amber-900/40 text-xs font-mono">
                          <span className="text-slate-300 font-sans font-semibold truncate max-w-[150px]">{item.name}</span>
                          <span className="font-bold text-amber-400 bg-amber-950 px-1.5 py-0.5 rounded border border-amber-800">
                            {item.stock} left
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: INVENTORY PRODUCT CRUD */}
          {activeTab === 'products' && (
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-450">Inventory Clusters</h3>
                <button
                  onClick={openAddForm}
                  className="px-3 py-1.5 text-xs font-bold rounded-lg cyber-button-purple flex items-center gap-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Insert Cargo Code</span>
                </button>
              </div>

              {/* Product Listing Manager */}
              <div className="p-5 rounded-2xl border border-slate-800 bg-slate-950/20 overflow-x-auto text-xs font-mono">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-900 text-slate-500">
                      <th className="pb-2">Preview</th>
                      <th className="pb-2">Product Info</th>
                      <th className="pb-2 text-right">Price</th>
                      <th className="pb-2 text-right">Stock</th>
                      <th className="pb-2 text-center">Deal</th>
                      <th className="pb-2 text-center">Console</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(p => (
                      <tr key={p.id} className="border-b border-slate-900/50 text-slate-350">
                        <td className="py-2.5">
                          <img src={p.imageUrl} alt={p.name} className="h-8 w-12 object-cover rounded bg-slate-900" />
                        </td>
                        <td className="py-2.5 font-sans font-semibold text-white">
                          <div>{p.name}</div>
                          <span className="text-[9px] uppercase px-1.5 py-0.2 rounded bg-slate-900 text-slate-500 border border-slate-850">
                            {p.category}
                          </span>
                        </td>
                        <td className="py-2.5 text-right font-bold text-cyan-400">
                          ${p.discountPrice || p.price}
                        </td>
                        <td className="py-2.5 text-right">
                          <span className={p.stock < 10 ? 'text-amber-400 font-bold' : ''}>{p.stock} units</span>
                        </td>
                        <td className="py-2.5 text-center">
                          {p.isDealOfTheDay ? (
                            <span className="px-1.5 py-0.5 rounded text-[8px] bg-pink-900/40 text-pink-400 border border-pink-800">
                              ACTIVE
                            </span>
                          ) : (
                            <span className="text-slate-600">-</span>
                          )}
                        </td>
                        <td className="py-2.5 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => openEditForm(p)}
                              className="p-1 hover:bg-white/5 text-slate-400 hover:text-white rounded"
                              title="Edit"
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id)}
                              className="p-1 hover:bg-red-950/20 text-slate-550 hover:text-red-400 rounded"
                              title="Delete"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: ORDER MANAGER LOGS */}
          {activeTab === 'orders' && (
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-450">Fulfillment Registers</h3>
              
              <div className="flex flex-col gap-4">
                {orders.length === 0 ? (
                  <div className="py-12 border border-dashed border-slate-850 text-center text-slate-500 text-xs">
                    No orders have been dispatched in the current log sequence.
                  </div>
                ) : (
                  orders.map(order => (
                    <div key={order.id} className="p-4 rounded-2xl border border-slate-850 bg-slate-900/20 flex flex-col gap-4 text-xs font-mono">
                      {/* Order info */}
                      <div className="flex flex-wrap justify-between items-start gap-2 border-b border-slate-900 pb-3">
                        <div>
                          <div className="font-bold text-white uppercase text-sm">BLOCK: {order.id}</div>
                          <div className="text-slate-500 mt-0.5">Cleared at: {new Date(order.createdAt).toLocaleString()}</div>
                          <div className="text-slate-500">Destination: {order.shippingAddress.fullName} - {order.shippingAddress.address}, {order.shippingAddress.city}</div>
                        </div>

                        {/* Status Change Dropdown */}
                        <div className="flex items-center gap-2 self-end sm:self-auto text-xs">
                          <span className="text-slate-400">Order Dispatch:</span>
                          <select
                            value={order.status}
                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                            className="bg-slate-950 border border-slate-850 text-cyan-400 font-bold rounded-lg p-1.5 focus:outline-none focus:border-cyan-500 cursor-pointer"
                          >
                            <option value="Pending">Pending Clearance</option>
                            <option value="Processing">Processing Matrix</option>
                            <option value="Shipped">Shipped in Transit</option>
                            <option value="Delivered">Delivered Cargo</option>
                          </select>
                        </div>
                      </div>

                      {/* Items */}
                      <div className="flex flex-col gap-2">
                        <span className="text-[10px] text-slate-550 uppercase font-bold tracking-wider">Manifest</span>
                        {order.items?.map((item: any) => (
                          <div key={item.id} className="flex justify-between items-center text-slate-300">
                            <span className="font-sans font-semibold text-white">{item.name} x{item.quantity}</span>
                            <span>${(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                        <div className="flex justify-between border-t border-slate-900 pt-2 font-bold text-cyan-450">
                          <span>Total Paid:</span>
                          <span>${order.totalAmount}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 4: USER CONTROL NODE */}
          {activeTab === 'users' && (
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-450">Account Profiles</h3>

              <div className="p-5 rounded-2xl border border-slate-800 bg-slate-950/20 overflow-x-auto text-xs font-mono">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-900 text-slate-500">
                      <th className="pb-2">Username</th>
                      <th className="pb-2">Email</th>
                      <th className="pb-2">Clearance Role</th>
                      <th className="pb-2 text-center">Security Status</th>
                      <th className="pb-2 text-center">Console</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id} className="border-b border-slate-900/50 text-slate-350">
                        <td className="py-2.5 font-sans font-semibold text-white">{u.username}</td>
                        <td className="py-2.5">{u.email}</td>
                        <td className="py-2.5">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                            u.role === 'admin' ? 'bg-purple-950/50 text-purple-300 border border-purple-800' : 'bg-slate-900 text-slate-400 border border-slate-850'
                          }`}>
                            {u.role.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-2.5 text-center">
                          {u.isActive ? (
                            <span className="text-emerald-400 font-bold">Authorized</span>
                          ) : (
                            <span className="text-red-400 font-bold">Revoked</span>
                          )}
                        </td>
                        <td className="py-2.5 text-center">
                          <button
                            onClick={() => handleToggleUserStatus(u.id)}
                            disabled={u.id === user.id}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border transition-colors ${
                              u.id === user.id
                                ? 'bg-slate-900 border-slate-850 text-slate-650 cursor-not-allowed'
                                : u.isActive
                                ? 'bg-red-950/30 border-red-500/20 text-red-400 hover:bg-red-500 hover:text-slate-950 hover:border-red-400'
                                : 'bg-emerald-950/30 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950 hover:border-emerald-400'
                            }`}
                          >
                            {u.isActive ? 'Block' : 'Authorize'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      )}

      {/* Product Edit/Add Modal overlay */}
      {formOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={() => setFormOpen(false)} />
          
          <div className="w-full max-w-lg glass-panel border border-slate-800 rounded-3xl p-6 shadow-2xl relative z-10 bg-slate-950">
            <h3 className="text-base font-bold uppercase tracking-wider text-white border-b border-slate-850 pb-2 mb-4">
              {editingProduct ? 'Modify Cargo Matrix' : 'Initialize New Cargo Block'}
            </h3>

            <form onSubmit={handleProductSubmit} className="flex flex-col gap-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1 sm:col-span-2">
                  <label className="text-[10px] font-bold uppercase text-slate-400">Product Title</label>
                  <input
                    type="text"
                    required
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    placeholder="e.g. HoloScreen VR"
                    className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-850 focus:outline-none focus:border-purple-500 text-white"
                  />
                </div>

                <div className="flex flex-col gap-1 sm:col-span-2">
                  <label className="text-[10px] font-bold uppercase text-slate-400">Telemetry Description</label>
                  <textarea
                    required
                    rows={2}
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    placeholder="Provide details about the item specifications..."
                    className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-850 focus:outline-none focus:border-purple-500 text-white resize-none"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">Base Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    placeholder="199.99"
                    className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-850 focus:outline-none focus:border-purple-500 text-white"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">Sale Discount Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={prodDiscPrice}
                    onChange={(e) => setProdDiscPrice(e.target.value)}
                    placeholder="Optional promo discount"
                    className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-850 focus:outline-none focus:border-purple-500 text-white"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">Sector Node</label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-850 focus:outline-none focus:border-purple-500 text-white cursor-pointer"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Gaming">Gaming</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Home">Home</option>
                    <option value="Books">Books</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">Initial Stock</label>
                  <input
                    type="number"
                    required
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    placeholder="10"
                    className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-850 focus:outline-none focus:border-purple-500 text-white font-mono"
                  />
                </div>

                <div className="flex flex-col gap-1 sm:col-span-2">
                  <label className="text-[10px] font-bold uppercase text-slate-400">Image Asset URL</label>
                  <input
                    type="url"
                    required
                    value={prodImgUrl}
                    onChange={(e) => setProdImgUrl(e.target.value)}
                    placeholder="https://unsplash.com/... product photo"
                    className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-850 focus:outline-none focus:border-purple-500 text-white font-mono"
                  />
                </div>

                {/* Deal of the Day Checkbox */}
                <div className="flex items-center gap-2 sm:col-span-2 p-2.5 rounded bg-slate-900 border border-slate-850 my-1">
                  <input
                    type="checkbox"
                    id="dealCheckbox"
                    checked={prodDeal}
                    onChange={(e) => setProdDeal(e.target.checked)}
                    className="h-4 w-4 rounded bg-slate-950 border-slate-800 text-purple-500 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                  />
                  <label htmlFor="dealCheckbox" className="text-[10px] font-bold uppercase text-slate-350 cursor-pointer">
                    Expose as &ldquo;Deal of the Day&rdquo; (automatically discounts item by 20% on home dashboard)
                  </label>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-3 justify-end mt-4 border-t border-slate-850 pt-3">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 rounded-lg font-bold uppercase tracking-wider text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg font-bold uppercase tracking-wider cyber-button-purple"
                >
                  Confirm Logs
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
