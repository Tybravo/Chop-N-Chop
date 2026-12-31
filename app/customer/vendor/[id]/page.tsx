"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import { useCallback, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Search } from "lucide-react";
import { SafeAvatar } from "@/components/SafeAvatar";
import CategoryPills from "@/components/customer/CategoryPills";
import { WindowBar } from "@/components/customer/delivery/WindowBar";
import { EmptyMenu } from "@/components/customer/meals/EmptyMenu";
import { MealGrid } from "@/components/customer/meals/MealGrid";
import { MealRating } from "@/components/customer/meals/MealRating";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { useLoad } from "@/hooks/useLoad";
import { useMenu } from "@/hooks/useMenu";
import { canOrder, windowLabel } from "@/lib/delivery-windows";
import { ALL, categoryOptions, filterMeals, NO_FILTER } from "@/lib/menu-filter";
import { getVendorStore } from "@/services/customer/vendor-store.service";
import { useOrderContext } from "@/store/useOrderContext";

export default function VendorStorePage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const { data: store, error: storeError, reload: reloadStore } = useLoad(useCallback(() => getVendorStore(id), [id]), LIVE_MS);
  const { meals, windows, selected, error, isLoading, reload } = useMenu();
  const setDeliveryWindow = useOrderContext((state) => state.setDeliveryWindow);
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState(ALL);

  const own = meals.filter((meal) => meal.vendorId === id);
  const categories = categoryOptions(own);
  const category = categories.some((option) => option.id === chosen) ? chosen : ALL;
  const found = filterMeals(own, { ...NO_FILTER, query, category });
  const elsewhere = windows.filter((window) => canOrder(window) && window.drop.id !== selected?.drop.id
    && window.drop.meals.some((meal) => meal.vendorId === id && !meal.soldOut));

  return (
    <div className="min-h-screen bg-gray-50 px-4 pb-32 pt-4 dark:bg-zinc-950 md:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <button type="button" onClick={() => (window.history.length > 2 ? router.back() : router.push("/customer/explore"))} aria-label="Go back" className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-100 bg-white text-gray-700 shadow-sm hover:bg-gray-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-gray-300">
          <ArrowLeft className="h-5 w-5" />
        </button>

        {!store ? <LoadState error={storeError} onRetry={reloadStore} /> : (
          <>
            <header className="flex items-center gap-4">
              <SafeAvatar src={store.pictureUrl || "/avatar-placeholder.svg"} alt="" width={72} height={72} className="h-[72px] w-[72px] shrink-0 rounded-full border border-gray-100 bg-white object-cover dark:border-zinc-800" />
              <div className="min-w-0">
                <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">{store.name}</h1>
                {store.category && <p className="text-[13px] text-gray-500 dark:text-gray-400">{store.category}</p>}
                <MealRating rating={store.rating} count={store.ratingCount} />
              </div>
            </header>
            {store.description && <p className="text-[14px] leading-relaxed text-gray-600 dark:text-gray-400">{store.description}</p>}
            <WindowBar />
            {isLoading || error ? <LoadState error={error} onRetry={reload} /> : (
              <>
                <Notice text={storeError} />
                {own.length > 0 && (
                  <label className="flex items-center gap-2.5 rounded-[16px] border border-gray-200 bg-white px-4 py-3 focus-within:border-[#FC6B31] dark:border-zinc-800 dark:bg-zinc-900">
                    <Search className="h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
                    <span className="sr-only">Search in {store.name}</span>
                    <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search in ${store.name}...`} className="w-full bg-transparent text-[14px] text-gray-900 outline-none dark:text-white" />
                  </label>
                )}
                {categories.length > 1 && <CategoryPills options={categories} activeId={category} onChange={setChosen} />}
                {found.length > 0 ? <MealGrid meals={found} /> : (
                  <EmptyMenu
                    title={own.length > 0 ? "No meals found" : "Nothing on sale for this delivery time"}
                    text={own.length > 0 ? "Try another word or category." : elsewhere.length > 0 ? "This vendor cooks for:" : "Please check back soon."}
                  >
                    {own.length === 0 && elsewhere.map((window) => (
                      <button key={window.id} type="button" onClick={() => setDeliveryWindow(window.id)} className="min-h-11 text-[14px] font-bold text-[#FC6B31]">{windowLabel(window)}</button>
                    ))}
                  </EmptyMenu>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
