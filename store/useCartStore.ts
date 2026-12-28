import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { MenuItem } from '@/types/menu';
import type { ServerCart } from '@/services/customer/checkout.service';

/** What the backend needs to accept a meal in an order: its day, and its drop if it belongs to one. */
export interface Orderable {
  date: string;
  dropMenuId: string | null;
}

export interface CartItem extends MenuItem {
  quantity: number;
  orderable?: Orderable;
}

interface SimpleCartItem {
  id: string | number;
  name: string;
  desc: string;
  price: number;
  image: string;
  quantity: number;
  imageUrl: string;
  description?: string;
  stock?: number;
  maxStock?: number;
  isSoldOut?: boolean;
  category?: 'meal' | 'drink' | 'extra';
  dietary?: string[];
  orderable?: Orderable;
}

type CartItemLike = CartItem | SimpleCartItem;

export type { SimpleCartItem, CartItemLike };

/** One order goes out with one drop, so meals of different days or drops can't share a cart. */
function belongTogether(a?: Orderable, b?: Orderable): boolean {
  if (!a || !b) return true;
  return a.date === b.date && (!a.dropMenuId || !b.dropMenuId || a.dropMenuId === b.dropMenuId);
}

interface CartState {
  items: CartItemLike[];
  /** The backend's copy of this cart, made at checkout. */
  serverCart: ServerCart | null;
  setServerCart: (cart: ServerCart | null) => void;
  addItem: (item: MenuItem) => void;
  /** False when the customer kept their cart instead of adding this meal. */
  addToCart: (item: SimpleCartItem) => boolean;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      serverCart: null,
      setServerCart: (serverCart) => set({ serverCart }),

      addItem: (item) => set((state) => {
        const existingItem = state.items.find((i) => i.id === item.id);
        if (existingItem) {
          return {
            items: state.items.map((i) => 
              i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
            )
          };
        }
        return { items: [...state.items, { ...item, quantity: 1 }] };
      }),
      
      addToCart: (newItem) => {
        const { items } = get();
        if (!items.every((item) => belongTogether(item.orderable, newItem.orderable))) {
          if (!window.confirm("Your cart has meals from another drop, which can't be delivered together. Empty your cart and add this meal?")) {
            return false;
          }
          set({ items: [{ ...newItem, quantity: 1 }], serverCart: null });
          return true;
        }
        const alreadyInCart = items.some((item) => item.id === newItem.id);
        set({
          items: alreadyInCart
            ? items.map((item) => item.id === newItem.id ? { ...item, quantity: item.quantity + 1 } : item)
            : [...items, { ...newItem, quantity: 1 }],
        });
        return true;
      },
      
      removeItem: (itemId) => set((state) => ({
        items: state.items.filter((i) => i.id !== itemId)
      })),
      
      updateQuantity: (itemId, quantity) => set((state) => ({
        items: quantity <= 0 
          ? state.items.filter((i) => i.id !== itemId)
          : state.items.map((i) => i.id === itemId ? { ...i, quantity } : i)
      })),
      
      clearCart: () => set({ items: [], serverCart: null }),
      
      getTotalItems: () => get().items.reduce((total, item) => total + item.quantity, 0),
      
      getTotalPrice: () => get().items.reduce((total, item) => total + (item.price * item.quantity), 0),
    }),
    {
      name: 'chopnchop-cart',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      // Meals saved by older versions lack what the backend needs, so they can't be ordered
      migrate: () => ({ items: [], serverCart: null }),
    }
  )
);
