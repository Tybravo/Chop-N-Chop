import { addDays, addHours, mealName, shortMoment } from "@/lib/drop-times";
import { lagosToday } from "@/lib/lagos-time";
import { ConfigureDropWindowRequest, DropWindowResponse } from "@/types/admin";

/** How long vendors need at least between the closing of orders and their arrival at the hub. */
export const HOURS_TO_COOK = 2;

/** The meal menus of a window, e.g. "Lunch, Dinner". */
export const windowLabel = ({ dropMenus }: DropWindowResponse) =>
  dropMenus.map((menu) => mealName(menu.category)).join(", ") || "N/A";

/** Only the menus are closed when ordering ends, so they say more than the window's own status. */
export function windowStatus({ status, dropMenus }: DropWindowResponse): string {
  if (dropMenus.some((menu) => menu.status === "OPEN")) return "OPEN";
  return dropMenus[0]?.status ?? status ?? "N/A";
}

/** Now in Lagos as "YYYY-MM-DDTHH:mm". */
export const lagosNow = () =>
  `${lagosToday()}T${new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", hour: "2-digit", minute: "2-digit" }).format(new Date())}`;

/** When vendors have to be at the hub, also when that was left to the usual two hours. */
export function arrivalOf({ deliveryDate, ordersCloseAt, vendorsArriveBy }: ConfigureDropWindowRequest): string {
  return vendorsArriveBy ? `${deliveryDate}T${vendorsArriveBy}` : addHours(ordersCloseAt, HOURS_TO_COOK);
}

/** Usually orders close at 5 PM the day before, so vendors know what to cook. */
export function usualTimes(deliveryDate: string): Pick<ConfigureDropWindowRequest, "ordersOpenAt" | "ordersCloseAt" | "vendorsArriveBy"> {
  const now = lagosNow();
  const dayBefore = addDays(deliveryDate, -1);
  const openFrom = (day: string) => (`${day}T09:00` > now ? `${day}T09:00` : `${now.slice(0, 13)}:00`);
  const evening = ["17:00", "20:00"].map((time) => `${dayBefore}T${time}`).find((time) => time > addHours(now, 1));
  if (evening) return { ordersOpenAt: openFrom(dayBefore), ordersCloseAt: evening, vendorsArriveBy: "10:00" };

  // Too late for that, so orders close on the day itself
  const morning = `${deliveryDate}T09:00`;
  const soon = `${addHours(now, 2).slice(0, 13)}:00`;
  const closes = morning > soon ? morning : soon.startsWith(deliveryDate) ? soon : `${deliveryDate}T23:00`;
  return { ordersOpenAt: openFrom(dayBefore < now.slice(0, 10) ? deliveryDate : dayBefore), ordersCloseAt: closes, vendorsArriveBy: "" };
}

/** What still has to change before a drop can be saved, or "". The backend checks the same. */
export function problemOf(drop: ConfigureDropWindowRequest, isNew: boolean): string {
  const { meals, deliveryDate, ordersOpenAt, ordersCloseAt, vendorsArriveBy } = drop;
  if (meals.length === 0) return "Choose at least one meal.";
  if (!deliveryDate) return "Choose the day of delivery.";
  if (!ordersOpenAt || !ordersCloseAt) return "Choose when orders open and close.";
  if (ordersCloseAt <= ordersOpenAt) return "Orders have to close after they open.";
  if (ordersCloseAt.slice(0, 10) > deliveryDate) return "Orders can't close after the day of delivery.";
  if (isNew && ordersCloseAt <= lagosNow()) return "Orders would already be closed. Choose a later closing time.";
  if (!vendorsArriveBy && ordersCloseAt.slice(0, 10) < deliveryDate) return "Choose when vendors have to be at the hub.";
  const arrival = arrivalOf(drop);
  if (arrival < addHours(ordersCloseAt, HOURS_TO_COOK)) return `Vendors need at least ${HOURS_TO_COOK} hours between the closing of orders and their arrival at the hub.`;

  const times = [...(drop.deliveryTimes ?? [])].sort((a, b) => a.startTime.localeCompare(b.startTime));
  if (times.some((time) => !time.startTime || !time.endTime || !(time.maxOrders >= 1))) return "Fill in every delivery time, or remove the empty ones.";
  if (times.some((time) => time.endTime <= time.startTime)) return "A delivery time has to end after it starts.";
  if (times.some((time) => `${deliveryDate}T${time.startTime}` < arrival)) return `Deliveries can't start before vendors are at the hub: ${shortMoment(arrival)}.`;
  if (times.some((time, index) => index > 0 && time.startTime < times[index - 1].endTime)) return "These delivery times overlap.";
  return "";
}
