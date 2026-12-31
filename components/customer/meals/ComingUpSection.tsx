"use client";

import { MealGrid } from "@/components/customer/meals/MealGrid";
import { canOrder, dayLabel, orderingNote, type DeliveryWindow } from "@/lib/delivery-windows";
import { mealsOf } from "@/services/customer/menu.service";

const MOST_MEALS = 8;

/** Meals of the drops after the chosen one, so customers see that they can order ahead. */
export function ComingUpSection({ windows, selected }: { windows: DeliveryWindow[]; selected: DeliveryWindow | null }) {
  const later = windows.filter((window, index) => canOrder(window) && window.drop.id !== selected?.drop.id
    && windows.findIndex((other) => canOrder(other) && other.drop.id === window.drop.id) === index);
  const meals = later.flatMap(({ drop }) => mealsOf(drop)).filter((meal) => !meal.soldOut).slice(0, MOST_MEALS);
  if (meals.length === 0) return null;

  return (
    <section className="space-y-4 md:mt-16" aria-labelledby="coming-up-title">
      <div>
        <h2 id="coming-up-title" className="text-[17px] font-bold tracking-tight text-gray-900 dark:text-white md:text-2xl">Order ahead</h2>
        <p className="text-[13px] text-gray-500 dark:text-gray-400">Meals from other drops that already take orders</p>
      </div>
      <MealGrid meals={meals} noteOf={(meal) => {
        const window = later.find(({ drop }) => drop.id === meal.orderable.dropMenuId)!;
        return [dayLabel(window.drop.date), orderingNote(window)].filter(Boolean).join(" · ");
      }} />
    </section>
  );
}
