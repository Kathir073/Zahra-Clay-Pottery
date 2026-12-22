"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  priceInr: number;
  image: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  removeItem: (productId: string, variantId: string) => void;
  updateQuantity: (productId: string, variantId: string, quantity: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      addItem: (incoming, qty = 1) =>
        set((state) => {
          const idx = state.items.findIndex(
            (i) => i.productId === incoming.productId && i.variantId === incoming.variantId
          );
          if (idx >= 0) {
            const next = [...state.items];
            const existing = next[idx]!;
            next[idx] = { ...existing, quantity: existing.quantity + qty };
            return { items: next, isOpen: true };
          }
          return { items: [...state.items, { ...incoming, quantity: qty }], isOpen: true };
        }),
      removeItem: (productId, variantId) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.variantId === variantId)
          ),
        })),
      updateQuantity: (productId, variantId, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter(
                (i) => !(i.productId === productId && i.variantId === variantId)
              ),
            };
          }
          return {
            items: state.items.map((i) =>
              i.productId === productId && i.variantId === variantId ? { ...i, quantity } : i
            ),
          };
        }),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "zahra-cart",
      partialize: (state) => ({ items: state.items }),
    }
  )
);

export function getCartCount(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.quantity, 0);
}

export function getCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.priceInr * i.quantity, 0);
}
