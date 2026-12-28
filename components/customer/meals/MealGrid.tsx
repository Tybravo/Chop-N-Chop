"use client";

import MealCard from "@/components/customer/MealCard";
import MealDetailsModal from "@/components/customer/MealDetailsModal";
import { useMealPopup } from "@/hooks/useMealPopup";
import type { MenuMeal } from "@/services/customer/menu.service";

/** Meals to choose from. Tapping one opens its details. */
export function MealGrid({ meals, noteOf }: { meals: MenuMeal[]; noteOf?: (meal: MenuMeal) => string }) {
  const { meal: opened, open, close } = useMealPopup(meals);
  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
        {meals.map((meal) => (
          <li key={meal.id} className="min-w-0"><MealCard meal={meal} note={noteOf?.(meal)} onClick={() => open(meal)} /></li>
        ))}
      </ul>
      {opened && <MealDetailsModal key={opened.id} meal={opened} onClose={close} />}
    </>
  );
}
