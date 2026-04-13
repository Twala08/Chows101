import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { toast } from 'sonner';

export interface SelectedExtra {
  name: string;
  price: number;
}

export interface CartItem {
  product_id: string;
  product_name: string;
  variant_label: string;
  price: number;
  quantity: number;
  image?: string;
  include_cutlery?: boolean;
  extras?: SelectedExtra[];
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: string, variantLabel: string, extras?: SelectedExtra[]) => void;
  updateQuantity: (productId: string, variantLabel: string, quantity: number, extras?: SelectedExtra[]) => void;
  toggleCutlery: (productId: string, variantLabel: string) => void;
  clearCart: () => void;
  cartCount: number;
  subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_KEY = 'chowz_cart';

const extrasKey = (extras?: SelectedExtra[]) =>
  (extras || []).map(e => e.name).sort().join(',');

const matchItem = (item: CartItem, productId: string, variantLabel: string, extras?: SelectedExtra[]) =>
  item.product_id === productId && item.variant_label === variantLabel && extrasKey(item.extras) === extrasKey(extras);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem(CART_KEY);
    if (saved) setCart(JSON.parse(saved));
  }, []);

  const persist = (items: CartItem[]) => {
    setCart(items);
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  };

  const addToCart = (item: CartItem) => {
    const idx = cart.findIndex(i => matchItem(i, item.product_id, item.variant_label, item.extras));
    let newCart: CartItem[];
    if (idx >= 0) {
      newCart = [...cart];
      newCart[idx].quantity += item.quantity;
    } else {
      newCart = [...cart, { ...item, include_cutlery: false }];
    }
    persist(newCart);
    toast.success(`Added ${item.product_name} to cart`);
  };

  const removeFromCart = (productId: string, variantLabel: string, extras?: SelectedExtra[]) => {
    persist(cart.filter(i => !matchItem(i, productId, variantLabel, extras)));
  };

  const updateQuantity = (productId: string, variantLabel: string, quantity: number, extras?: SelectedExtra[]) => {
    if (quantity <= 0) return removeFromCart(productId, variantLabel, extras);
    persist(cart.map(i => matchItem(i, productId, variantLabel, extras) ? { ...i, quantity } : i));
  };

  const toggleCutlery = (productId: string, variantLabel: string) => {
    persist(cart.map(i =>
      i.product_id === productId && i.variant_label === variantLabel
        ? { ...i, include_cutlery: !i.include_cutlery }
        : i
    ));
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem(CART_KEY);
  };

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = cart.reduce((sum, i) => {
    const extrasTotal = (i.extras || []).reduce((s, e) => s + e.price, 0);
    return sum + (i.price + extrasTotal) * i.quantity;
  }, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, toggleCutlery, clearCart, cartCount, subtotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
