import { formatTime } from "@/services/customer/menu.service";
import { DropWindowResponse, DropWindowType } from "@/types/admin";

export const WINDOW_LABELS: Record<DropWindowType, string> = {
  BREAKFAST: "Breakfast",
  LUNCH: "Lunch",
  DINNER: "Dinner",
  ALL_DAY: "All Day",
};

export const ARRIVAL_HINT = "At least 2 hours after ordering closes. If ordering closes on the drop date, you can leave this empty for exactly 2 hours.";

export const categoryLabel = (category: string) => WINDOW_LABELS[category as DropWindowType] ?? category;

/** The meal menus of a window, e.g. "Lunch, Dinner". */
export const windowLabel = ({ dropMenus }: DropWindowResponse) =>
  dropMenus.map((menu) => categoryLabel(menu.category)).join(", ") || "N/A";

/** Only the menus are closed when ordering ends, so they say more than the window's own status. */
export function windowStatus({ status, dropMenus }: DropWindowResponse): string {
  if (dropMenus.some((menu) => menu.status === "OPEN")) return "OPEN";
  return dropMenus[0]?.status ?? status ?? "N/A";
}

/** Which days customers can order on, or "" if that's only the day of the drop. */
export function orderDays({ activeDate, ordersFrom, ordersUntil }: DropWindowResponse): string {
  const from = ordersFrom ?? activeDate;
  const until = ordersUntil ?? activeDate;
  if (from === activeDate) return "";
  return from === until ? `Orders on ${from}` : `Orders from ${from} until ${until}`;
}

/** E.g. "Orders from 2026-12-07, 9:00 AM until 2026-12-08, 10:30 AM" */
export function orderPeriod({ activeDate, ordersFrom, ordersUntil, startTime, endTime }: DropWindowResponse): string {
  const from = ordersFrom ?? activeDate;
  const until = ordersUntil ?? activeDate;
  return from === until
    ? `Orders on ${from}, ${formatTime(startTime)} - ${formatTime(endTime)}`
    : `Orders from ${from}, ${formatTime(startTime)} until ${until}, ${formatTime(endTime)}`;
}

/** Dates are "YYYY-MM-DD". */
export const addDays = (date: string, days: number) => new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);

export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
