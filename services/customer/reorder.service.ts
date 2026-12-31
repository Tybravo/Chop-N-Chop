import { canOrder, currentWindow, toWindows, type DeliveryWindow } from "@/lib/delivery-windows";
import { getDrops, getMenu, type MenuMeal } from "@/services/customer/menu.service";
import { useOrderContext } from "@/store/useOrderContext";

export interface OrderedMeal {
  name: string;
  quantity: number;
  /** Missing for products and for orders from before it was kept. */
  dishId?: string | null;
}

export interface Reorder {
  window: DeliveryWindow | null;
  available: { meal: MenuMeal; quantity: number }[];
  /** Names of meals that can't be had, or not as many as last time. */
  missing: string[];
}

/** The meals on sale for the customer's delivery window. */
export async function getCurrentMenu(): Promise<MenuMeal[]> {
  const { deliveryWindow, resolvedZone } = useOrderContext.getState();
  const window = currentWindow(toWindows(await getDrops()), deliveryWindow);
  return window ? getMenu(window.drop, resolvedZone) : [];
}

function match(ordered: OrderedMeal[], menu: MenuMeal[], window: DeliveryWindow): Reorder {
  const found = ordered.map(({ name, quantity, dishId }) => {
    const meal = menu.find((option) => !option.soldOut && (dishId ? option.dishId === dishId : option.name === name));
    return { name, quantity, meal };
  });
  return {
    window,
    available: found.flatMap(({ meal, quantity }) => (meal ? [{ meal, quantity: Math.min(quantity, meal.remaining) }] : [])),
    missing: found.filter(({ meal, quantity }) => !meal || meal.remaining < quantity)
      .map(({ name, meal }) => (meal ? `${name} (only ${meal.remaining} left)` : name)),
  };
}

/** Looks for the meals of an earlier order, first in the customer's delivery window and then in the later ones. */
export async function findAgain(ordered: OrderedMeal[]): Promise<Reorder> {
  const { deliveryWindow, resolvedZone } = useOrderContext.getState();
  const windows = toWindows(await getDrops());
  const current = currentWindow(windows, deliveryWindow);
  const oneForEachDrop = [current, ...windows.filter(canOrder)]
    .filter((window, index, all) => window && all.findIndex((other) => other?.drop.id === window.drop.id) === index);

  let best: Reorder = { window: null, available: [], missing: ordered.map(({ name }) => name) };
  for (const window of oneForEachDrop) {
    const result = match(ordered, await getMenu(window!.drop, resolvedZone), window!);
    if (result.available.length > best.available.length) best = result;
    if (best.missing.length === 0) break;
  }
  return best;
}
