import type { Tone } from "@/lib/rider-labels";
import { formatTime, lagosTime, lagosToday } from "@/lib/lagos-time";
import { slotLabel, type Drop, type DropSlot } from "@/services/customer/menu.service";
import type { Orderable } from "@/store/useCartStore";

export type WindowStatus = "available" | "limited" | "closing" | "full" | "closed" | "upcoming";

/** A time customers can have their order brought: one slot of a drop, or the whole drop if it has no slots. */
export interface DeliveryWindow {
  id: string;
  drop: Drop;
  slot: DropSlot | null;
  status: WindowStatus;
}

export const WINDOW_STATUS: Record<WindowStatus, { label: string; tone: Tone }> = {
  available: { label: "Available", tone: "green" },
  limited: { label: "Limited", tone: "yellow" },
  closing: { label: "Closing soon", tone: "yellow" },
  full: { label: "Full", tone: "red" },
  closed: { label: "Closed", tone: "gray" },
  upcoming: { label: "Not open yet", tone: "gray" },
};

const CLOSING_SOON_MS = 60 * 60_000;
const NEARLY_FULL = 0.2;
const MEALS_OF_A_DAY = ["BREAKFAST", "LUNCH", "DINNER"];

/** Orders the drops of a day, because not every drop has delivery times. Unknown ones come last. */
function placeInDay({ drop }: DeliveryWindow): number {
  const place = MEALS_OF_A_DAY.indexOf(drop.category?.toUpperCase() ?? "");
  return place < 0 ? MEALS_OF_A_DAY.length : place;
}

function statusOf(drop: Drop, slot: DropSlot | null): WindowStatus {
  const now = Date.now();
  const closes = drop.closeTime ? lagosTime(drop.closeTime).getTime() : Infinity;
  if (drop.status !== "OPEN" || now >= closes) return "closed";
  if (drop.openTime && now < lagosTime(drop.openTime).getTime()) return "upcoming";
  if (slot?.full) return "full";
  if (closes - now < CLOSING_SOON_MS) return "closing";
  return slot && slot.remaining <= slot.capacity * NEARLY_FULL ? "limited" : "available";
}

export const canOrder = ({ status }: DeliveryWindow) => status === "available" || status === "limited" || status === "closing";

/** Earliest delivery first. `within` keeps only the windows that meals of a cart can go out with. */
export function toWindows(drops: Drop[], within?: Orderable): DeliveryWindow[] {
  return drops
    .filter((drop) => !within || (within.dropMenuId ? drop.id === within.dropMenuId : drop.date === within.date))
    .flatMap((drop) => (drop.slots.length > 0 ? drop.slots : [null])
      .map((slot) => ({ id: slot?.id ?? drop.id, drop, slot, status: statusOf(drop, slot) })))
    .sort((a, b) => a.drop.date.localeCompare(b.drop.date) || placeInDay(a) - placeInDay(b) || (a.slot?.startTime ?? "").localeCompare(b.slot?.startTime ?? ""));
}

/** The window the customer chose as long as it takes orders, or else the next one that does. */
export const currentWindow = (windows: DeliveryWindow[], chosenId: string | null): DeliveryWindow | null =>
  windows.find((window) => window.id === chosenId && canOrder(window)) ?? windows.find(canOrder) ?? null;

/** When customers can order again if no window takes orders now. */
export function nextOpening(windows: DeliveryWindow[]): string {
  const next = windows.find(({ status }) => status === "upcoming");
  return next ? `Next: ${windowLabel(next)}. ${orderingNote(next)}` : "";
}

export function dayLabel(date: string): string {
  if (date === lagosToday()) return "Today";
  if (date === lagosToday(1)) return "Tomorrow";
  return new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(date));
}

/** "today at 10:30 AM" or "Wed, 9 Dec at 10:30 AM" */
function momentLabel(value: string): string {
  const [date, time] = value.split("T");
  return `${dayLabel(date).replace(/^T/, "t")} at ${formatTime(time)}`;
}

export function timeLabel({ drop, slot }: DeliveryWindow): string {
  if (slot) return slotLabel(slot);
  return drop.category ? `${drop.category.toLowerCase().replace("_", "-")} drop` : "drop";
}

/** "Tomorrow, 12:00 PM - 2:00 PM" */
export const windowLabel = (window: DeliveryWindow) => `${dayLabel(window.drop.date)}, ${timeLabel(window)}`;

/** "Orders close today at 10:30 AM", or why the window can't be chosen. */
export function orderingNote({ drop, status }: DeliveryWindow): string {
  if (status === "closed") return "Ordering has ended";
  if (status === "full") return "No room left";
  if (status === "upcoming") return `Ordering opens ${momentLabel(drop.openTime!)}`;
  return drop.closeTime ? `Orders close ${momentLabel(drop.closeTime)}` : "";
}
