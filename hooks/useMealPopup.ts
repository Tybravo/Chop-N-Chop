import { useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { mealLink, mealPage } from "@/lib/meal-link";
import type { MenuMeal } from "@/services/customer/menu.service";

const onHistoryChange = (update: () => void) => {
  window.addEventListener("popstate", update);
  return () => window.removeEventListener("popstate", update);
};
const openedMeal = (): string | null => window.history.state?.mealId ?? null;

/**
 * Opens a meal over the menu under the meal's own link, without loading a page.
 * Going back closes it. Whoever opens or reloads the link gets app/customer/meals/[id] instead.
 */
export function useMealPopup(meals: MenuMeal[]) {
  const router = useRouter();
  const pathname = usePathname();
  const openId = useSyncExternalStore(onHistoryChange, openedMeal, () => null);

  return {
    meal: meals.find((meal) => meal.id === openId && mealPage(meal) === pathname) ?? null,
    open: (meal: MenuMeal) => window.history.pushState({ mealId: meal.id }, "", mealLink(meal)),
    close: () => router.back(),
  };
}
