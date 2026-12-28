"use client";

import { Plus } from "lucide-react";
import Image from "next/image";
import { MealRating } from "@/components/customer/meals/MealRating";
import type { MenuMeal } from "@/services/customer/menu.service";
import { useCartStore } from "@/store/useCartStore";

const FEW_LEFT = 5;

interface MealCardProps {
  meal: MenuMeal;
  /** For example the delivery time, on pages that show meals of several drops. */
  note?: string;
  onClick: () => void;
}

export default function MealCard({ meal, note, onClick }: MealCardProps) {
  const addMeals = useCartStore((state) => state.addMeals);
  const inCart = useCartStore((state) => state.items.find((item) => item.id === meal.id)?.quantity ?? 0);
  const label = meal.soldOut ? "Sold out" : meal.remaining <= FEW_LEFT ? `Only ${meal.remaining} left` : "";

  return (
    <article className={`group relative flex h-full w-full flex-col rounded-[20px] border border-gray-50 bg-white p-3 shadow-[0_2px_12px_rgba(0,0,0,0.04)] transition-all hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/30 ${meal.soldOut ? "opacity-60" : ""}`}>
      {label && (
        <span className={`absolute left-5 top-5 z-10 rounded-full px-2.5 py-1 text-[11px] font-bold text-white ${meal.soldOut ? "bg-gray-900" : "bg-red-600"}`}>{label}</span>
      )}
      <div className="mb-3 aspect-square w-full shrink-0 overflow-hidden rounded-2xl bg-gray-50 dark:bg-zinc-800">
        <Image src={meal.image} alt="" width={400} height={400} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
      </div>
      <h3 className="mb-1 text-[14px] font-bold leading-tight text-gray-900 dark:text-white">
        {/* Covers the whole card */}
        <button type="button" onClick={onClick} className="line-clamp-2 text-left before:absolute before:inset-0 before:rounded-[20px] focus-visible:outline-none focus-visible:before:ring-2 focus-visible:before:ring-[#FC6B31]">
          {meal.name}
        </button>
      </h3>
      <p className="line-clamp-1 text-[12px] text-gray-500 dark:text-gray-400">{meal.vendor}</p>
      {note && <p className="line-clamp-1 text-[12px] font-semibold text-[#c9480f] dark:text-orange-400">{note}</p>}
      <MealRating rating={meal.rating} count={meal.ratingCount} />
      <div className="mt-auto flex min-h-11 items-center justify-between pt-1">
        <span className="text-[15px] font-extrabold text-gray-900 dark:text-white">₦{meal.price.toLocaleString()}</span>
        {!meal.soldOut && (
          <button
            type="button"
            onClick={() => addMeals([{ meal, quantity: 1 }])}
            disabled={inCart >= meal.remaining}
            aria-label={`Add ${meal.name} to your cart${inCart ? `, ${inCart} in it` : ""}`}
            className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FC6B31] text-[14px] font-bold text-white shadow-sm transition-colors hover:bg-orange-600 active:scale-95 disabled:bg-gray-300 dark:disabled:bg-zinc-700"
          >
            {inCart || <Plus className="h-4 w-4" strokeWidth={3} aria-hidden="true" />}
          </button>
        )}
      </div>
    </article>
  );
}
