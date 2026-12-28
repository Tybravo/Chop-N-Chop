import { create } from "zustand";
import { favoriteService, type Favorite } from "@/services/customer/favorite.service";

interface FavoritesState {
  /** Null until they are loaded. Newest first. */
  favorites: Favorite[] | null;
  load: () => Promise<void>;
  /** Shows the change at once, and takes it back if it can't be saved. */
  toggle: (favorite: Favorite) => Promise<void>;
}

let loading: Promise<void> | null = null;
let changes = 0;

export const useFavorites = create<FavoritesState>()((set, get) => {
  const show = (favorite: Favorite, isFavorite: boolean) => set(({ favorites }) => {
    const others = (favorites ?? []).filter(({ dishId }) => dishId !== favorite.dishId);
    return { favorites: isFavorite ? [favorite, ...others] : others };
  });

  return {
    favorites: null,

    // Every heart on a page asks for this, and they share one answer
    load: () => (loading ??= (async () => {
      const before = changes;
      const favorites = await favoriteService.list();
      if (before === changes) set({ favorites }); // Otherwise the answer may be older than what is shown
    })().finally(() => { loading = null; })),

    toggle: async (favorite) => {
      if (!get().favorites) await get().load();
      const wasFavorite = !!get().favorites?.some(({ dishId }) => dishId === favorite.dishId);
      changes++;
      show(favorite, !wasFavorite);
      try {
        await (wasFavorite ? favoriteService.remove(favorite.dishId) : favoriteService.add(favorite));
      } catch (error) {
        show(favorite, wasFavorite);
        throw error;
      } finally {
        changes++;
      }
    },
  };
});
