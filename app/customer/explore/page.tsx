"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ChefHat, Search, SlidersHorizontal } from "lucide-react";
import { Modal } from "@/components/Modal";
import CategoryPills from "@/components/customer/CategoryPills";
import { DropCarousel } from "@/components/customer/delivery/DropCarousel";
import { EmptyMenu } from "@/components/customer/meals/EmptyMenu";
import { MealGrid } from "@/components/customer/meals/MealGrid";
import { LoadState } from "@/components/rider/common/LoadState";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useMenu } from "@/hooks/useMenu";
import { canOrder, windowLabel } from "@/lib/delivery-windows";
import { ALL, categoryOptions, filterMeals, NO_FILTER, SORTS, type MenuFilter } from "@/lib/menu-filter";
import { mealsOf } from "@/services/customer/menu.service";
import { useOrderContext } from "@/store/useOrderContext";

const ROUND_BUTTON = "flex h-11 w-11 items-center justify-center rounded-full border border-gray-100 bg-white text-gray-700 shadow-sm transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FC6B31] dark:border-zinc-800 dark:bg-zinc-900 dark:text-gray-300";

function PriceField({ label, value, onChange }: { label: string; value: number | null; onChange: (value: number | null) => void }) {
  return (
    <label className="flex-1 text-[13px] font-bold text-gray-700 dark:text-gray-300">
      {label}
      <input
        type="text"
        inputMode="numeric"
        placeholder="Any"
        value={value ?? ""}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, "").slice(0, 7);
          onChange(digits ? Number(digits) : null);
        }}
        className="mt-1.5 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-[14px] text-gray-900 outline-none focus:border-[#FC6B31] dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
      />
    </label>
  );
}

function FilterDialog({ filter, onChange, onClose }: { filter: MenuFilter; onChange: (filter: MenuFilter) => void; onClose: () => void }) {
  return (
    <Modal isOpen onClose={onClose} title="Sort and filter">
      <div className="space-y-6">
        <fieldset>
          <legend className="mb-2 text-[13px] font-bold text-gray-700 dark:text-gray-300">Sort by</legend>
          <div className="flex flex-wrap gap-2">
            {SORTS.map((sort) => (
              <button
                key={sort}
                type="button"
                aria-pressed={filter.sort === sort}
                onClick={() => onChange({ ...filter, sort })}
                className={`min-h-11 rounded-full border px-4 text-[13px] font-bold transition-colors ${filter.sort === sort ? "border-[#FC6B31] bg-[#FC6B31] text-white" : "border-gray-200 bg-white text-gray-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-gray-300"}`}
              >
                {sort}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="flex gap-3">
          <PriceField label="Lowest price (₦)" value={filter.minPrice} onChange={(minPrice) => onChange({ ...filter, minPrice })} />
          <PriceField label="Highest price (₦)" value={filter.maxPrice} onChange={(maxPrice) => onChange({ ...filter, maxPrice })} />
        </div>
        <div className="flex gap-3">
          <PrimaryButton variant="outline" className="flex-1" onClick={() => onChange({ ...NO_FILTER, query: filter.query, category: filter.category })}>Reset</PrimaryButton>
          <PrimaryButton className="flex-1" onClick={onClose}>Show meals</PrimaryButton>
        </div>
      </div>
    </Modal>
  );
}

function ExploreContent() {
  const router = useRouter();
  const [filter, setFilter] = useState<MenuFilter>({ ...NO_FILTER, query: useSearchParams().get("q") ?? "" });
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const setDeliveryWindow = useOrderContext((state) => state.setDeliveryWindow);
  const { meals, windows, selected, error, isLoading, reload } = useMenu();

  // The chosen category may not be on sale in another delivery window
  const categories = categoryOptions(meals);
  const category = categories.some(({ id }) => id === filter.category) ? filter.category : ALL;
  const applied = { ...filter, category };
  const found = filterMeals(meals, applied);
  const isFiltered = filter.sort !== NO_FILTER.sort || filter.minPrice !== null || filter.maxPrice !== null;
  const vendors = [...new Map(meals.filter((meal) => meal.vendorId).map((meal) => [meal.vendorId, meal.vendor]))];
  const elsewhere = found.length > 0 ? [] : windows.filter((window) =>
    canOrder(window) && window.drop.id !== selected?.drop.id && filterMeals(mealsOf(window.drop), applied).some((meal) => !meal.soldOut));

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-zinc-950 pb-32">
      <header className="sticky top-0 z-40 space-y-4 border-b border-gray-100 bg-white/90 px-4 py-4 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between">
          <button type="button" onClick={() => (window.history.length > 2 ? router.back() : router.push("/customer/home"))} aria-label="Go back" className={ROUND_BUTTON}>
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-[17px] font-bold text-gray-900 dark:text-white">Explore</h1>
          <div className="w-11" aria-hidden="true" />
        </div>
        <div className="mx-auto flex w-full max-w-7xl gap-3">
          <label className="flex flex-1 items-center gap-2.5 rounded-[16px] border border-transparent bg-gray-100 px-4 py-3.5 focus-within:border-[#FC6B31] dark:bg-zinc-900">
            <Search className="h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
            <span className="sr-only">Search food or vendors</span>
            <input
              type="search"
              placeholder="Search food or vendors..."
              value={filter.query}
              onChange={(e) => setFilter({ ...filter, query: e.target.value })}
              className="w-full bg-transparent text-[14px] text-gray-900 outline-none placeholder:text-gray-500 dark:text-white"
            />
          </label>
          <button
            type="button"
            onClick={() => setIsFilterOpen(true)}
            aria-label={isFiltered ? "Sort and filter, in use" : "Sort and filter"}
            className={`flex w-[52px] shrink-0 items-center justify-center rounded-[16px] border shadow-sm transition-colors ${isFiltered ? "border-[#FC6B31] bg-[#FC6B31] text-white" : "border-gray-200 bg-white text-gray-700 hover:border-[#FC6B31] dark:border-zinc-800 dark:bg-zinc-900 dark:text-gray-300"}`}
          >
            <SlidersHorizontal className="h-5 w-5" />
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-7 px-4 pt-6">
        <DropCarousel />
        {isLoading || error ? <LoadState error={error} onRetry={reload} /> : (
          <>
            {categories.length > 1 && <CategoryPills options={categories} activeId={category} onChange={(id) => setFilter({ ...filter, category: id })} />}

            {vendors.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-[17px] font-extrabold tracking-tight text-gray-900 dark:text-white">Stores</h2>
                <ul className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                  {vendors.map(([id, name]) => (
                    <li key={id}>
                      <Link href={`/customer/vendor/${id}`} className="flex w-[220px] items-center gap-3 rounded-[20px] border border-gray-100 bg-white p-4 shadow-sm transition-colors hover:border-[#FC6B31] dark:border-zinc-800 dark:bg-zinc-900">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FC6B31]/10 text-[#FC6B31]"><ChefHat className="h-5 w-5" /></span>
                        <span className="min-w-0 truncate text-[14px] font-bold text-gray-900 dark:text-white">{name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="space-y-4">
              <h2 className="text-[17px] font-extrabold tracking-tight text-gray-900 dark:text-white">{category === ALL ? "Meals" : category}</h2>
              {found.length > 0 ? <MealGrid meals={found} /> : (
                <EmptyMenu
                  title="No meals found"
                  text={elsewhere.length > 0 ? "But there are some for another delivery time:" : meals.length === 0 ? (selected ? "Nothing is on sale for this delivery time." : "Nothing is on sale right now.") : "Try another word or fewer filters."}
                >
                  {elsewhere.map((window) => (
                    <button key={window.id} type="button" onClick={() => setDeliveryWindow(window.id)} className="min-h-11 text-[14px] font-bold text-[#FC6B31]">
                      {windowLabel(window)}
                    </button>
                  ))}
                </EmptyMenu>
              )}
            </section>
          </>
        )}
      </div>
      {isFilterOpen && <FilterDialog filter={filter} onChange={setFilter} onClose={() => setIsFilterOpen(false)} />}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50/50 dark:bg-zinc-950" />}>
      <ExploreContent />
    </Suspense>
  );
}
