import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { ServerCart } from '@/services/customer/checkout.service';
import type { MenuMeal } from '@/services/customer/menu.service';

/** What the backend needs to accept a meal in an order: its day, and its drop if it belongs to one. */
export interface Orderable {
  date: string;
  dropMenuId: string | null;
}

export interface CartItem {
  id: string;
  dishId?: string;
  name: string;
  vendor?: string;
  price: number;
  /** For each meal, on top of its price. */
  packagingFee?: number;
  imageUrl: string;
  /** How many could still be ordered when the menu was last loaded. */
  remaining?: number;
  quantity: number;
  orderable?: Orderable;
}

const toItem = (meal: MenuMeal, quantity: number): CartItem => ({
  id: meal.id,
  dishId: meal.dishId,
  name: meal.name,
  vendor: meal.vendor,
  price: meal.price,
  packagingFee: meal.packagingFee,
  imageUrl: meal.image,
  remaining: meal.remaining,
  quantity: Math.min(quantity, meal.remaining),
  orderable: meal.orderable,
});

/** One order goes out with one drop, so meals of different days or drops can't share a cart. */
export function belongTogether(a?: Orderable, b?: Orderable): boolean {
  if (!a || !b) return true;
  return a.date === b.date && (!a.dropMenuId || !b.dropMenuId || a.dropMenuId === b.dropMenuId);
}

/** The drop that a cart goes out with. Meals without one of their own go along with the others. */
export const orderableOf = (items: CartItem[]): Orderable | undefined =>
  (items.find((item) => item.orderable?.dropMenuId) ?? items[0])?.orderable;

export const foodTotal = (items: CartItem[]) => items.reduce((total, item) => total + item.price * item.quantity, 0);
export const packagingTotal = (items: CartItem[]) => items.reduce((total, item) => total + (item.packagingFee ?? 0) * item.quantity, 0);

interface CartState {
  items: CartItem[];
  /** The backend's copy of this cart, made at checkout. */
  serverCart: ServerCart | null;
  setServerCart: (cart: ServerCart | null) => void;
  /** Never adds more than are left. False when the customer kept their cart instead of adding these meals. */
  addMeals: (meals: { meal: MenuMeal; quantity: number }[]) => boolean;
  /** Takes over the current price and stock of meals in the cart. */
  refreshMeals: (meals: MenuMeal[]) => void;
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

      addMeals: (meals) => {
        let { items, serverCart } = get();
        if (!meals.every(({ meal }) => items.every((item) => belongTogether(item.orderable, meal.orderable)))) {
          if (!window.confirm("Your cart has meals from another drop, which can't be delivered together. Empty your cart and add this instead?")) {
            return false;
          }
          items = [];
          serverCart = null;
        }
        for (const { meal, quantity } of meals) {
          const inCart = items.find((item) => item.id === meal.id);
          const added = toItem(meal, (inCart?.quantity ?? 0) + quantity);
          items = inCart ? items.map((item) => (item === inCart ? added : item)) : [...items, added];
        }
        set({ items: items.filter((item) => item.quantity > 0), serverCart });
        return true;
      },

      refreshMeals: (meals) => {
        const current = new Map(meals.map((meal) => [meal.id, meal]));
        set((state) => ({
          items: state.items.map((item) => {
            const meal = current.get(item.id);
            return meal ? { ...toItem(meal, item.quantity), quantity: item.quantity } : item;
          }),
        }));
      },

      removeItem: (itemId) => set((state) => ({ items: state.items.filter((item) => item.id !== itemId) })),

      updateQuantity: (itemId, quantity) => set((state) => ({
        items: quantity <= 0
          ? state.items.filter((item) => item.id !== itemId)
          : state.items.map((item) => (item.id === itemId ? { ...item, quantity } : item)),
      })),

      clearCart: () => set({ items: [], serverCart: null }),

      getTotalItems: () => get().items.reduce((total, item) => total + item.quantity, 0),

      getTotalPrice: () => foodTotal(get().items),
    }),
    {
      name: 'chopnchop-cart',
      storage: createJSONStorage(() => localStorage),
      version: 2,
      migrate: (saved, version) => {
        // Meals from before version 1 lack what the backend needs, so they can't be ordered
        if (version < 1) return { items: [], serverCart: null };
        const { items, serverCart } = saved as { items: (CartItem & { description?: string })[]; serverCart: ServerCart | null };
        return { serverCart, items: items.map((item) => ({ ...item, vendor: item.description?.split(" • ")[0] })) };
      },
    }
  )
);
