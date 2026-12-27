import { DropWindowResponse, DropWindowType } from "@/types/admin";

export const WINDOW_LABELS: Record<DropWindowType, string> = {
  BREAKFAST: "Breakfast",
  LUNCH: "Lunch",
  DINNER: "Dinner",
  ALL_DAY: "All Day",
};

export const categoryLabel = (category: string) => WINDOW_LABELS[category as DropWindowType] ?? category;

/** The meal menus of a window, e.g. "Lunch, Dinner". */
export const windowLabel = ({ dropMenus }: DropWindowResponse) =>
  dropMenus.map((menu) => categoryLabel(menu.category)).join(", ") || "N/A";

/** Only the menus are closed when ordering ends, so they say more than the window's own status. */
export function windowStatus({ status, dropMenus }: DropWindowResponse): string {
  if (dropMenus.some((menu) => menu.status === "OPEN")) return "OPEN";
  return dropMenus[0]?.status ?? status ?? "N/A";
}
