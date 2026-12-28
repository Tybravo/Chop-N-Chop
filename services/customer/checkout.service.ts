import axios from "axios";
import type { Coordinates } from "@/lib/map-location";
import { customerApiClient } from "@/lib/api/customerApiClient";
import { toInternationalPhone } from "@/lib/phone";
import { lagosTime, lagosToday } from "@/services/customer/menu.service";
import type { CartItem } from "@/store/useCartStore";

/** The cart as the backend knows it. Its prices are the ones the customer pays. */
export interface ServerCart {
  id: string;
  hubId: string;
  catalogDate: string;
  totalAmount: number;
  discountAmount: number | null;
  appliedPromoCode: string | null;
  /** Already part of the total. Missing while the backend is still an older version. */
  packagingFee?: number;
  items: { id: string; scheduledItemId: string; name: string; peopleCount: number; unitPrice: number; totalPrice: number }[];
}

export interface CheckoutDetails {
  cart: ServerCart;
  zoneId: string;
  dropMenuId: string;
  dropSlotId?: string;
  address: string;
  /** The door, if the customer marked it on the map. */
  location?: Coordinates;
  phone: string;
  /** Only for customers without an account. */
  guest?: { firstName: string; lastName: string; email: string };
}

export interface StartedPayment {
  orderId: string;
  reference: string;
  amount: number;
  /** Opens the payment window for this order. */
  accessCode: string;
  /** The server cancels the order after this moment and refunds later payments. */
  payBefore: number;
}

/** A meal of an order as kept on the device. Orders from before vendors were shown lack the last two. */
export interface PlacedItem {
  name: string;
  quantity: number;
  price: number;
  vendorName?: string;
  dishId?: string;
}

/** What the confirmation page shows. Kept on the device, since guests can't load their order from an account. */
export interface PlacedOrder {
  orderId: string;
  reference: string;
  createdAt: string;
  items: PlacedItem[];
  subtotal: number;
  /** Missing on orders from before it existed. */
  packaging?: number;
  discount: number;
  deliveryFee: number;
  total: number;
  address: string;
  phone: string;
  email: string;
  isGuest: boolean;
}

/** An order placed without an account, as kept on the device. */
export interface GuestOrder {
  id: string;
  createdAt: string;
  totalAmount: number;
  deliveryFee: number;
  discount?: number;
  packaging?: number;
  items: PlacedItem[];
  status: string;
  deliveryAddress: string;
  /** Orders from before tracking existed were saved without it. */
  phone?: string;
}

const LAST_ORDER_KEY = "chopnchop_last_order";
const GUEST_ORDERS_KEY = "chopnchop_guest_orders";
/** Read by the promo pages. */
const ACTIVE_CART_KEY = "chopnchop_active_cart_id";

/** A message that can be shown to the customer as it is. */
export class CheckoutError extends Error {}

export function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof CheckoutError) return error.message;
  if (axios.isAxiosError(error)) {
    if (!error.response) return "We couldn't reach the server. Please check your connection and try again.";
    return error.response.data?.message || fallback;
  }
  return fallback;
}

/** Makes the server's cart hold exactly these items. Every line is sent again, so prices are always current. */
export async function syncCart(items: CartItem[], hubId: string, known: ServerCart | null): Promise<ServerCart> {
  const unavailable = items.find((item) => !item.orderable || item.orderable.date < lagosToday());
  if (unavailable) {
    throw new CheckoutError(`${unavailable.name} is no longer available. Please remove it from your cart.`);
  }
  const date = items[0]?.orderable?.date;
  if (!date) throw new CheckoutError("Your cart is empty.");

  const reusable = known && known.hubId === hubId && known.catalogDate === date ? known : null;
  let cart: ServerCart;
  try {
    cart = await fillCart(items, hubId, date, reusable);
  } catch (error) {
    // The saved cart may have expired or been paid for in the meantime
    if (!reusable || !(error instanceof CheckoutError)) throw error;
    cart = await fillCart(items, hubId, date, null);
  }
  localStorage.setItem(ACTIVE_CART_KEY, cart.id);
  return cart;
}

async function fillCart(items: CartItem[], hubId: string, date: string, start: ServerCart | null): Promise<ServerCart> {
  let cart = start;
  for (const item of items) {
    const line = cart?.items.find((found) => found.scheduledItemId === item.id);
    const quantity = { peopleCount: item.quantity, portionSize: "REGULAR" };
    try {
      const res = cart && line
        ? await customerApiClient.patch<ServerCart>(`/api/v1/carts/${cart.id}/items/${line.id}`, quantity)
        : await customerApiClient.post<ServerCart>("/api/v1/carts/items",
            { cartId: cart?.id, hubId, catalogDate: date, scheduledItemId: item.id, ...quantity });
      cart = res.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 400) {
        throw new CheckoutError(`${item.name}: ${errorMessage(error, "This meal can't be ordered right now.")}`);
      }
      throw error;
    }
  }
  if (!cart) throw new CheckoutError("Your cart is empty.");

  // A signed-in customer's cart may still hold meals from another device or an earlier visit
  const filled = cart;
  const wanted = new Set(items.map((item) =>
    filled.items.find((line) => line.scheduledItemId === item.id && line.peopleCount === item.quantity)?.id));
  for (const line of filled.items.filter((found) => !wanted.has(found.id))) {
    cart = (await customerApiClient.delete<ServerCart>(`/api/v1/carts/${filled.id}/items/${line.id}`)).data;
  }
  return cart;
}

export async function applyPromo(cartId: string, promoCode: string): Promise<ServerCart> {
  return (await customerApiClient.post<ServerCart>(`/api/v1/carts/${cartId}/promo`, { promoCode })).data;
}

export async function removePromo(cartId: string): Promise<ServerCart> {
  return (await customerApiClient.delete<ServerCart>(`/api/v1/carts/${cartId}/promo`)).data;
}

/** Places the order, which holds the meals until `payBefore`, and prepares its payment. */
export async function startPayment(details: CheckoutDetails): Promise<StartedPayment> {
  const { cart, zoneId, dropMenuId, dropSlotId, address, location, guest } = details;
  const phoneNumber = toInternationalPhone(details.phone);
  const res = guest
    ? await customerApiClient.post("/api/v1/orders/guest/initialize",
        { sessionId: cart.id, dropMenuId, dropSlotId, guest: { ...guest, phoneNumber }, delivery: { address, zoneId, location } })
    : await customerApiClient.post("/api/v1/orders",
        { cartId: cart.id, orderType: "DROP", dropMenuId, dropSlotId, deliveryAddress: address, recipientPhone: phoneNumber, zoneId, location });
  const { orderId, payment } = res.data.data;
  return { orderId, reference: payment.transactionReference, amount: Number(payment.amount), accessCode: payment.accessCode,
    payBefore: payment.payBefore ? lagosTime(payment.payBefore.slice(0, 19)).getTime() : Date.now() + 30 * 60_000 };
}

/** Paying takes a moment, so a payment that ends within a minute isn't opened again. */
export const canStillBePaid = (payment: StartedPayment) => Date.now() < payment.payBefore - 60_000;

/** False when the payment didn't go through. Throws when that couldn't be found out. */
export async function isPaymentConfirmed(reference: string): Promise<boolean> {
  try {
    await customerApiClient.get(`/api/v1/payments/verify/${encodeURIComponent(reference)}`);
    return true;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 400) return false;
    throw error;
  }
}

function read<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
}

export const getGuestOrders = (): GuestOrder[] => read<GuestOrder[]>(GUEST_ORDERS_KEY) ?? [];

function saveGuestOrder(order: PlacedOrder, status: string) {
  const saved: GuestOrder = {
    id: order.orderId,
    createdAt: order.createdAt,
    totalAmount: order.total,
    deliveryFee: order.deliveryFee,
    discount: order.discount,
    packaging: order.packaging,
    items: order.items,
    status,
    deliveryAddress: order.address,
    phone: order.phone,
  };
  const others = getGuestOrders().filter((other) => other.id !== saved.id);
  localStorage.setItem(GUEST_ORDERS_KEY, JSON.stringify([saved, ...others].slice(0, 20)));
}

/** Does nothing for an order that isn't kept on this device. */
export function updateGuestOrder(orderId: string, change: Partial<GuestOrder>) {
  localStorage.setItem(GUEST_ORDERS_KEY, JSON.stringify(
    getGuestOrders().map((order) => (order.id === orderId ? { ...order, ...change } : order))));
}

/** For an order that is in the customer's account now. */
export function forgetGuestOrder(orderId: string) {
  localStorage.setItem(GUEST_ORDERS_KEY, JSON.stringify(getGuestOrders().filter((order) => order.id !== orderId)));
}

export function rememberOrder(order: PlacedOrder) {
  localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
  if (order.isGuest) saveGuestOrder(order, "PENDING_PAYMENT");
}

export function markOrderPaid(reference: string) {
  localStorage.removeItem(ACTIVE_CART_KEY);
  const order = getPlacedOrder(reference);
  if (order?.isGuest) saveGuestOrder(order, "PAID");
}

/** For creating an account with the address of the order, so that the order ends up in it. */
export function getLastGuestEmail(): string {
  const order = read<PlacedOrder>(LAST_ORDER_KEY);
  return order?.isGuest ? order.email : "";
}

export function getPlacedOrder(reference: string | null): PlacedOrder | null {
  const order = read<PlacedOrder>(LAST_ORDER_KEY);
  return order && order.reference === reference ? order : null;
}
