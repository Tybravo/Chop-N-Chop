import type { Coordinates, LivePosition } from "@/lib/map-location";
import axios from "axios";
import { customerApiClient, customerSession } from "@/lib/api/customerApiClient";
import { toInternationalPhone } from "@/lib/phone";
import { formatApiError } from "@/lib/format-error";
import { orderState } from "@/lib/order-labels";
import { getGuestOrders, updateGuestOrder, type GuestOrder, type PlacedItem } from "@/services/customer/checkout.service";
import { lagosTime } from "@/services/customer/menu.service";

export interface CustomerOrder {
  id: string;
  reference: string;
  createdAt: Date;
  status: string;
  items: PlacedItem[];
  /** Part of the total, next to the meals. */
  packaging: number;
  discount: number;
  deliveryFee: number;
  total: number;
  address: string;
}

export interface OrderPage {
  orders: CustomerOrder[];
  hasMore: boolean;
}

export interface OrderTracking {
  orderId: string;
  reference: string;
  stage: string;
  message: string;
  deliverFrom: string | null;
  deliverUntil: string | null;
  deliveryAddress: string | null;
  riderFirstName: string | null;
  /** The door, if the customer marked it on the map. */
  destination?: Coordinates | null;
  /** Only while the rider is on the way to this customer. */
  rider?: LivePosition | null;
  /** Customers who get their order first. */
  stopsBefore?: number;
  canCancel: boolean;
  cancelUntil: string | null;
  items: {
    name: string;
    quantity: number;
    refunded: boolean;
    // Missing while the backend is still an older version
    id?: string;
    vendorName?: string | null;
    /** Null when the order doesn't go through a hub. */
    atHub?: boolean | null;
    canRate?: boolean;
    stars?: number | null;
  }[];
}

interface ServerOrder {
  id: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  items: { name: string; peopleCount: number; totalPrice: number; vendorName?: string | null; dishId?: string | null }[];
  // Missing while the backend is still an older version
  reference?: string;
  deliveryFee?: number | null;
  discountAmount?: number | null;
  packagingFee?: number | null;
  deliveryAddress?: string | null;
}

/** The customer has to sign in, or a guest to enter the phone number of the order. */
export class AccessNeededError extends Error {}

const PAGE_SIZE = 20;
const SIGN_IN_AGAIN = "Please sign in again to see your orders.";

const referenceOf = (orderId: string) => orderId.slice(0, 8).toUpperCase();

async function ask<T>(request: Promise<{ data: T }>, fallback: string): Promise<T> {
  try {
    return (await request).data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) throw new AccessNeededError(SIGN_IN_AGAIN);
      if (!error.response) throw new Error("We couldn't reach the server. Please check your connection and try again.");
    }
    throw new Error(formatApiError(error, fallback));
  }
}

function fromServer(order: ServerOrder): CustomerOrder {
  const meals = order.items.reduce((sum, item) => sum + item.totalPrice, 0);
  const discount = order.discountAmount ?? 0;
  const packaging = order.packagingFee ?? 0;
  return {
    id: order.id,
    reference: order.reference ?? referenceOf(order.id),
    createdAt: lagosTime(order.createdAt),
    status: order.status,
    items: order.items.map((item) => {
      const quantity = item.peopleCount || 1;
      return {
        name: item.name, quantity, price: item.totalPrice / quantity,
        vendorName: item.vendorName ?? undefined, dishId: item.dishId ?? undefined,
      };
    }),
    packaging,
    discount,
    deliveryFee: order.deliveryFee ?? Math.max(0, order.totalAmount - meals - packaging + discount),
    total: order.totalAmount,
    address: order.deliveryAddress ?? "",
  };
}

const fromDevice = (order: GuestOrder): CustomerOrder => ({
  id: order.id,
  reference: referenceOf(order.id),
  createdAt: new Date(order.createdAt),
  status: order.status,
  items: order.items,
  packaging: order.packaging ?? 0,
  discount: order.discount ?? 0,
  deliveryFee: order.deliveryFee,
  total: order.totalAmount,
  address: order.deliveryAddress,
});

const trackAsGuest = (orderId: string, phone: string) =>
  ask(customerApiClient.post<OrderTracking>("/api/v1/orders/guest/track", { orderId, phoneNumber: toInternationalPhone(phone) }), "We couldn't find this order.");

/** Guest orders are only known to the device, so each open one is looked up again. */
async function getDeviceOrders(): Promise<CustomerOrder[]> {
  await Promise.allSettled(getGuestOrders()
    .filter((order) => order.phone && !orderState(order.status).finished)
    .map(async (order) => updateGuestOrder(order.id, { status: (await trackAsGuest(order.id, order.phone!)).stage })));
  return getGuestOrders().map(fromDevice);
}

export const orderService = {
  /** Newest first. */
  getOrders: async (page = 0): Promise<OrderPage> => {
    if (!customerSession.exists()) return { orders: await getDeviceOrders(), hasMore: false };
    const found = await ask(
      customerApiClient.get<{ content: ServerOrder[]; last: boolean }>("/api/v1/orders/mine", { params: { page, size: PAGE_SIZE } }),
      "We couldn't load your orders. Please try again.");
    return { orders: found.content.map(fromServer), hasMore: !found.last };
  },

  /** `phone` is only needed for a guest order that was placed on another device. */
  getTracking: async (orderId: string, phone?: string): Promise<OrderTracking> => {
    const guestPhone = phone ?? getGuestOrders().find((order) => order.id === orderId)?.phone;
    if (guestPhone) {
      const tracking = await trackAsGuest(orderId, guestPhone);
      updateGuestOrder(orderId, { status: tracking.stage, phone: guestPhone });
      return tracking;
    }
    if (!customerSession.exists()) throw new AccessNeededError("Enter the phone number you gave with this order.");
    return ask(customerApiClient.get<OrderTracking>(`/api/v1/orders/${orderId}/tracking`), "We couldn't find this order.");
  },

  /** The code the rider asks for. Guests get it by email only. */
  getDeliveryCode: async (orderId: string): Promise<string | null> => {
    if (!customerSession.exists() || getGuestOrders().some((order) => order.id === orderId)) return null;
    return (await ask(customerApiClient.get<{ pickupCode: string | null }>(`/api/v1/orders/${orderId}`), "We couldn't load your delivery code.")).pickupCode;
  },

  cancel: async (orderId: string): Promise<void> => {
    await ask(customerApiClient.patch(`/api/v1/orders/${orderId}/cancel`), "We couldn't cancel this order. Please try again.");
  },

  rate: async (orderId: string, itemId: string, stars: number): Promise<void> => {
    const phone = getGuestOrders().find((order) => order.id === orderId)?.phone;
    await ask(phone
      ? customerApiClient.post("/api/v1/ratings/guest", { orderId, itemId, stars, phoneNumber: toInternationalPhone(phone) })
      : customerApiClient.post("/api/v1/ratings", { orderId, itemId, stars }), "We couldn't save your rating. Please try again.");
  },

  /** The latest paid order that is still on its way to the customer. */
  getActive: async (): Promise<OrderTracking | null> => {
    const { orders } = await orderService.getOrders();
    const active = orders.find(({ status }) => !orderState(status).finished && orderState(status).step > 0);
    return active ? orderService.getTracking(active.id) : null;
  },
};
