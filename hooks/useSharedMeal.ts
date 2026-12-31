import { useMenu } from "@/hooks/useMenu";
import { canOrder, type DeliveryWindow } from "@/lib/delivery-windows";
import { isMeal } from "@/lib/meal-link";
import { mealsOf, type MenuMeal } from "@/services/customer/menu.service";

interface Offer {
  meal: MenuMeal;
  window: DeliveryWindow;
}

/**
 * The meal that a link is about, in the drop that was shared as long as it can be ordered from it.
 * Otherwise in the customer's own delivery window, or else in the next drop that has it.
 * `others` are the other drops that it can be ordered from.
 */
export function useSharedMeal(ref: string, dropId: string | null) {
  const { meals, windows, selected, error, isLoading, isHubLoading, reload } = useMenu();

  const here = meals.find((meal) => isMeal(meal, ref)) ?? null;
  const offers = windows
    .filter((window, index) => canOrder(window) && windows.findIndex((other) => canOrder(other) && other.drop.id === window.drop.id) === index)
    .flatMap((window): Offer[] => {
      const meal = window.drop.id === selected?.drop.id ? here : mealsOf(window.drop).find((other) => isMeal(other, ref));
      return meal && !meal.soldOut ? [{ meal, window }] : [];
    });

  const shared = offers.find(({ window }) => window.drop.id === dropId)?.meal;
  const meal = shared ?? (here && !here.soldOut ? here : offers[0]?.meal ?? here);
  return {
    meal,
    others: offers.filter((offer) => offer.meal !== meal),
    error,
    // The hub's own meals arrive after the drops
    isLoading: isLoading || (!meal && !error && isHubLoading),
    reload,
  };
}
