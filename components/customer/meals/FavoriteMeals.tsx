"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import Image from "next/image";
import Link from "next/link";
import { DropCarousel } from "@/components/customer/delivery/DropCarousel";
import { EmptyMenu } from "@/components/customer/meals/EmptyMenu";
import { FavoriteHeart } from "@/components/customer/meals/FavoriteButton";
import { MealGrid } from "@/components/customer/meals/MealGrid";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { useLoad } from "@/hooks/useLoad";
import { useMenu } from "@/hooks/useMenu";
import { pageOf } from "@/lib/meal-link";
import type { Favorite } from "@/services/customer/favorite.service";
import { FALLBACK_IMAGE, vendorLabel, type MenuMeal } from "@/services/customer/menu.service";
import { orderService } from "@/services/customer/order.service";
import { useFavorites } from "@/store/useFavorites";

const loadOrders = () => orderService.getOrders();
const HEADING = "text-[17px] font-extrabold tracking-tight text-gray-900 dark:text-white";

/** Its page tells whether another drop has it. */
function NotOnSale({ favorite }: { favorite: Favorite }) {
  return (
    <li className="flex items-center gap-3 rounded-[20px] border border-gray-100 bg-white p-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <Link href={pageOf(favorite.dishId)} className="flex min-w-0 flex-1 items-center gap-3">
        <Image src={favorite.imageUrl || FALLBACK_IMAGE} alt="" width={112} height={112} className="h-14 w-14 shrink-0 rounded-2xl bg-gray-50 object-cover dark:bg-zinc-800" />
        <span className="min-w-0">
          <span className="block truncate text-[14px] font-bold text-gray-900 dark:text-white">{favorite.name}</span>
          <span className="block truncate text-[12px] text-gray-500 dark:text-gray-400">{vendorLabel(favorite.vendorName)}</span>
          <span className="block text-[12px] font-semibold text-gray-600 dark:text-gray-400">Not on sale for this time</span>
        </span>
      </Link>
      <FavoriteHeart favorite={favorite} />
    </li>
  );
}

/** Meals the customer marked with a heart, and those they ordered before with the most ordered first. */
export function FavoriteMeals() {
  const favorites = useFavorites((state) => state.favorites);
  const { error: favoritesError, reload: reloadFavorites } = useLoad(useFavorites.getState().load);
  const { data: past, error: pastError } = useLoad(loadOrders, LIVE_MS);
  const { meals, error, isLoading, isHubLoading, reload } = useMenu();

  if (error || isLoading || isHubLoading) return <LoadState error={error} onRetry={reload} />;
  if (!favorites) return <LoadState error={favoritesError} onRetry={reloadFavorites} />;

  const mealOf = ({ dishId }: Favorite) => meals.find((meal) => meal.dishId === dishId);
  const onSale = favorites.flatMap((favorite) => mealOf(favorite) ?? []);
  const notOnSale = favorites.filter((favorite) => !mealOf(favorite));

  const ordered = past?.orders.flatMap((order) => order.items) ?? [];
  const timesOrdered = (meal: MenuMeal) => ordered.filter((item) => (item.dishId ? item.dishId === meal.dishId : item.name === meal.name)).length;
  const usual = meals.filter((meal) => timesOrdered(meal) > 0 && !onSale.includes(meal)).sort((a, b) => timesOrdered(b) - timesOrdered(a));

  return (
    <div className="space-y-7">
      <DropCarousel />
      <section className="space-y-3">
        <h2 className={HEADING}>Your favorites</h2>
        {favorites.length === 0 && (
          <EmptyMenu title="No favorites yet" text="Tap the heart on a meal to keep it here.">
            <Link href="/customer/explore" className="inline-flex min-h-11 items-center text-[14px] font-bold text-[#FC6B31]">Browse meals</Link>
          </EmptyMenu>
        )}
        {onSale.length > 0 && <MealGrid meals={onSale} />}
        {notOnSale.length > 0 && <ul className="space-y-3">{notOnSale.map((favorite) => <NotOnSale key={favorite.dishId} favorite={favorite} />)}</ul>}
      </section>
      <Notice text={pastError} />
      {usual.length > 0 && (
        <section className="space-y-3">
          <h2 className={HEADING}>Ordered before</h2>
          <MealGrid meals={usual} />
        </section>
      )}
    </div>
  );
}
