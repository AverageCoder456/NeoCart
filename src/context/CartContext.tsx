'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  stock: number;
}

interface CartContextType {
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  addToCart: (item: Omit<CartItem, 'quantity'>, quantity?: number) => { success: boolean; error?: string };
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => { success: boolean; error?: string };
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);

  // Load cart from LocalStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('neocart_items');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch {
        setCart([]);
      }
    }
  }, []);

  // Sync cart with LocalStorage when modified
  const saveCart = (newCart: CartItem[]) => {
    setCart(newCart);
    localStorage.setItem('neocart_items', JSON.stringify(newCart));
  };

  const addToCart = (product: Omit<CartItem, 'quantity'>, quantity = 1) => {
    const existingIndex = cart.findIndex(item => item.id === product.id);
    const currentQtyInCart = existingIndex > -1 ? cart[existingIndex].quantity : 0;
    
    if (currentQtyInCart + quantity > product.stock) {
      return { 
        success: false, 
        error: `Only ${product.stock} units available in stock. You already have ${currentQtyInCart} in your cart.` 
      };
    }

    let updatedCart = [...cart];
    if (existingIndex > -1) {
      updatedCart[existingIndex].quantity += quantity;
    } else {
      updatedCart.push({ ...product, quantity });
    }

    saveCart(updatedCart);
    return { success: true };
  };

  const removeFromCart = (id: string) => {
    const updatedCart = cart.filter(item => item.id !== id);
    saveCart(updatedCart);
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return { success: true };
    }

    const item = cart.find(i => i.id === id);
    if (!item) return { success: false, error: 'Item not found in cart' };

    if (quantity > item.stock) {
      return { 
        success: false, 
        error: `Only ${item.stock} units available in stock.` 
      };
    }

    const updatedCart = cart.map(i => i.id === id ? { ...i, quantity } : i);
    saveCart(updatedCart);
    return { success: true };
  };

  const clearCart = () => {
    saveCart([]);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = parseFloat(cart.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2));

  return (
    <CartContext.Provider value={{
      cart,
      cartCount,
      cartTotal,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
