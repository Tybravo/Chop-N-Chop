import { LIVE_MS } from "@/hooks/useRefresh";
import { useCallback, useMemo } from "react";
import { useDeliveryWindows } from "@/hooks/useDeliveryWindows";
import { useLoad } from "@/hooks/useLoad";
import { getHubMeals, mealsOf, type MenuMeal } from "@/services/customer/menu.service";
import { useOrderContext } from "@/store/useOrderContext";

/** The meals that can be ordered for the customer's delivery window. */
export function useMenu() {
  const { windows, selected, error, isLoading, reload } = useDeliveryWindows();
  const zone = useOrderContext((state) => state.resolvedZone);
  const drop = selected?.drop;
  const id = drop?.id;
  const date = drop?.date;
  const loadHubMeals = useCallback(async (): Promise<MenuMeal[]> => (id && date ? getHubMeals({ id, date }, zone) : []), [id, date, zone]);
  const { data: hubMeals, isLoading: isHubLoading } = useLoad(loadHubMeals, LIVE_MS);

  const meals = useMemo(() => [...(drop ? mealsOf(drop) : []), ...(hubMeals ?? [])], [drop, hubMeals]);
  return { meals, windows, selected, error, isLoading, isHubLoading, reload };
}
