"use client";

import { useEffect } from "react";
import { Heart } from "lucide-react";
import { useAction } from "@/hooks/useAction";
import type { Favorite } from "@/services/customer/favorite.service";
import type { MenuMeal } from "@/services/customer/menu.service";
import { useFavorites } from "@/store/useFavorites";

export function FavoriteHeart({ favorite }: { favorite: Favorite }) {
  const { favorites, load, toggle } = useFavorites();
  const { error, run } = useAction();
  const isFavorite = !!favorites?.some(({ dishId }) => dishId === favorite.dishId);

  useEffect(() => { load().catch(() => undefined); }, [load]);

  return (
    <button
      type="button"
      onClick={() => run("toggle", () => toggle(favorite))}
      aria-pressed={isFavorite}
      aria-label={`Favorite ${favorite.name}`}
      className="flex h-11 min-w-11 shrink-0 items-center justify-center rounded-full bg-white/90 px-3 text-[13px] font-bold text-gray-900 shadow-sm transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FC6B31] dark:bg-zinc-900/90 dark:text-white dark:hover:bg-zinc-900"
    >
      <Heart className={`h-5 w-5 transition-colors ${isFavorite ? "fill-red-500 text-red-500" : ""}`} aria-hidden="true" />
      <span role="status" className="not-empty:ml-1.5">{error && "Not saved. Try again"}</span>
    </button>
  );
}

/** Products can't be favorites yet, only cooked meals. */
export function FavoriteButton({ meal }: { meal: MenuMeal }) {
  return meal.dishId && <FavoriteHeart favorite={{ dishId: meal.dishId, name: meal.name, vendorName: meal.vendor, imageUrl: meal.image }} />;
}
