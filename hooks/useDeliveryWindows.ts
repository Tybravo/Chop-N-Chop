import { useMemo } from "react";
import { useLoad } from "@/hooks/useLoad";
import { currentWindow, toWindows } from "@/lib/delivery-windows";
import { getDrops } from "@/services/customer/menu.service";
import type { Orderable } from "@/store/useCartStore";
import { useOrderContext } from "@/store/useOrderContext";

/** Keeps places left and closing times current while a page stays open. */
const EVERY_MS = 60_000;

/** When customers can have their order brought. `within` limits it to what meals of a cart can go out with. */
export function useDeliveryWindows(within?: Orderable) {
  const { data: drops, error, isLoading, reload } = useLoad(getDrops, EVERY_MS);
  const chosenId = useOrderContext((state) => state.deliveryWindow);
  const date = within?.date;
  const dropMenuId = within?.dropMenuId ?? null;
  const windows = useMemo(() => toWindows(drops ?? [], date ? { date, dropMenuId } : undefined), [drops, date, dropMenuId]);
  return { windows, selected: currentWindow(windows, chosenId), error, isLoading, reload };
}
