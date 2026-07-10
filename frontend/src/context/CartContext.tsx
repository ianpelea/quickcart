'use client';

// Client-side shopping cart, persisted to localStorage so it survives reloads.

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CartItem, Product } from '@/lib/types';

const STORAGE_KEY = 'quickcart.cart';

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  total: number;
  addItem: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

// Pure helper — exported for unit testing.
export function calculateCartTotal(items: CartItem[]): number {
  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  return Math.round((total + Number.EPSILON) * 100) / 100;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Load persisted cart on mount.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      // Ignore malformed storage.
    }
    setHydrated(true);
  }, []);

  // Persist on change (after initial hydration to avoid clobbering).
  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const value = useMemo<CartContextValue>(() => {
    return {
      items,
      itemCount: items.reduce((n, i) => n + i.quantity, 0),
      total: calculateCartTotal(items),
      addItem(product, quantity = 1) {
        setItems((prev) => {
          const existing = prev.find((i) => i.product.id === product.id);
          if (existing) {
            return prev.map((i) =>
              i.product.id === product.id
                ? { ...i, quantity: Math.min(i.quantity + quantity, product.stock) }
                : i,
            );
          }
          return [...prev, { product, quantity: Math.min(quantity, product.stock) }];
        });
      },
      updateQuantity(productId, quantity) {
        setItems((prev) =>
          prev
            .map((i) =>
              i.product.id === productId
                ? { ...i, quantity: Math.max(1, Math.min(quantity, i.product.stock)) }
                : i,
            )
            .filter((i) => i.quantity > 0),
        );
      },
      removeItem(productId) {
        setItems((prev) => prev.filter((i) => i.product.id !== productId));
      },
      clear() {
        setItems([]);
      },
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within a CartProvider');
  return ctx;
}
