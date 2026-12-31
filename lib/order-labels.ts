import { type Tone } from "@/lib/rider-labels";

interface OrderState {
  label: string;
  tone: Tone;
  /** How many of ORDER_STEPS are reached. */
  step: number;
  /** Nothing will change any more. */
  finished?: boolean;
}

export const ORDER_STEPS = ["Confirmed", "Being prepared", "At our hub", "On the way", "Delivered"];

const UNPAID: OrderState = { label: "Not paid yet", tone: "yellow", step: 0 };
const CONFIRMED: OrderState = { label: "Confirmed", tone: "blue", step: 1 };
const PREPARING: OrderState = { label: "Being prepared", tone: "blue", step: 2 };
const PACKED: OrderState = { label: "Packed", tone: "blue", step: 3 };
const ON_THE_WAY: OrderState = { label: "On the way", tone: "blue", step: 4 };
const DELIVERED: OrderState = { label: "Delivered", tone: "green", step: 5, finished: true };
const NOT_DELIVERED: OrderState = { label: "Not delivered", tone: "red", step: 0, finished: true };

/** The order list has the server's order status, tracking its finer stages. Both are looked up here. */
const STATES: Record<string, OrderState> = {
  DRAFT: UNPAID,
  PENDING_PAYMENT: UNPAID,
  AWAITING_PAYMENT: UNPAID,
  PAID: CONFIRMED,
  CONFIRMED,
  PROCESSING: PREPARING,
  PREPARING,
  COLLECTING: { ...PACKED, label: "Arriving at our hub" },
  CONSOLIDATED: PACKED,
  RIDER_ASSIGNED: PACKED,
  READY_FOR_PICKUP: PACKED,
  CUSTOMER_ARRIVED: PACKED,
  IN_TRANSIT: ON_THE_WAY,
  OUT_FOR_DELIVERY: ON_THE_WAY,
  RIDER_ARRIVED: { ...ON_THE_WAY, label: "Your rider is here" },
  DELIVERED,
  COMPLETED: DELIVERED,
  PICKED_UP: DELIVERED,
  DELIVERY_FAILED: NOT_DELIVERED,
  RETURNED_TO_HUB: NOT_DELIVERED,
  NO_SHOW: NOT_DELIVERED,
  NOT_PICKED_UP: NOT_DELIVERED,
  CANCELLED: { label: "Cancelled", tone: "gray", step: 0, finished: true },
};

export const orderState = (status: string): OrderState => STATES[status] ?? { label: "In progress", tone: "gray", step: 0 };

export const naira = (amount: number) => `₦${amount.toLocaleString("en-NG")}`;

/** "Jollof Rice and 2 more" */
export function mealsLabel(items: { name: string }[]): string {
  if (items.length === 0) return "Order";
  return items.length === 1 ? items[0].name : `${items[0].name} and ${items.length - 1} more`;
}

export const orderDate = (date: Date) => date.toLocaleString("en-NG", { timeZone: "Africa/Lagos", dateStyle: "medium", timeStyle: "short" });
