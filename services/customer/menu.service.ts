import axios from "axios";
import { customerApiClient } from "@/lib/api/customerApiClient";
import { zoneService } from "@/services/customer/zone.service";
import type { Orderable } from "@/store/useCartStore";

const FALLBACK_IMAGE = "/hero-food-illustration.png";
const COOKED_MEALS = "Cooked Meals";

/** A meal or product that can be put in the cart today. */
export interface MenuMeal {
  id: string;
  name: string;
  vendor: string;
  price: number;
  image: string;
  description?: string;
  ingredients?: string;
  remaining: number;
  soldOut: boolean;
  categoryId: string;
  categoryName: string;
  deliveryLabel: string;
  orderable: Orderable;
}

export interface DropSlot {
  id: string;
  startTime: string;
  endTime: string;
  full: boolean;
}

export interface Drop {
  id: string;
  date: string;
  category: string | null;
  openTime: string | null;
  closeTime: string | null;
  status: string;
  meals: { id: string; name: string; imageUrl: string | null; currentPrice: number; remainingQty: number; soldOut: boolean }[];
  slots: DropSlot[];
}

interface DailyMenu {
  date: string;
  categories?: {
    id: string;
    name: string;
    products?: { id: string; name: string; price: number; soldOut: boolean; vendorName: string; remainingQuantity: number; pickupWindow: string }[];
  }[];
  dishes?: {
    id: string;
    name: string;
    fixedPrice: number;
    isSoldOut: boolean;
    vendorName: string;
    imageUrl: string | null;
    description: string | null;
    ingredientsText: string | null;
    remainingQuantity: number;
    pickupWindow: string;
  }[];
}

/** Turns "13:30:00" into "1:30 PM". */
export function formatTime(time: string): string {
  const [hour, minute] = time.split(":").map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`;
}

export const slotLabel = (slot: DropSlot) => `${formatTime(slot.startTime)} - ${formatTime(slot.endTime)}`;

/** Times without a zone from the backend are in Lagos time, whatever the customer's device is set to. */
export const lagosTime = (value: string) => new Date(`${value}+01:00`);

/** Today's date in Lagos as YYYY-MM-DD. */
export const lagosToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());

function isOpen(drop: Drop): boolean {
  const now = new Date();
  return drop.status === "OPEN"
    && (!drop.openTime || lagosTime(drop.openTime) <= now)
    && (!drop.closeTime || now < lagosTime(drop.closeTime));
}

/** The backend sends a shortened ID when it doesn't know the vendor's name. */
const vendorLabel = (name?: string) => (!name || name.startsWith("Vendor ID") ? "Chop n' Chop Kitchen" : name);

/** Drops that take orders right now. */
export async function getOpenDrops(): Promise<Drop[]> {
  const res = await customerApiClient.get<Drop[]>("/api/v1/drops/today");
  return (Array.isArray(res.data) ? res.data : []).filter(isOpen)
    .map((drop) => ({ ...drop, slots: [...drop.slots].sort((a, b) => a.startTime.localeCompare(b.startTime)) }));
}

/** Everything on sale today: the meals of the open drops, and the hub's own menu once a zone is chosen. */
export async function getTodaysMenu(zone: { zoneId: string; hubId?: string } | null): Promise<MenuMeal[]> {
  const [drops, menu] = await Promise.all([getOpenDrops(), getHubMenu(zone)]);

  const dropMeals = drops.flatMap((drop) => drop.meals.map((meal): MenuMeal => ({
    id: meal.id,
    name: meal.name,
    vendor: vendorLabel(),
    price: meal.currentPrice,
    image: meal.imageUrl || FALLBACK_IMAGE,
    remaining: meal.remainingQty,
    soldOut: meal.soldOut,
    categoryId: "cooked-meals",
    categoryName: COOKED_MEALS,
    deliveryLabel: drop.slots.length > 0 ? slotLabel(drop.slots.find((slot) => !slot.full) ?? drop.slots[0]) : "Today's drop",
    orderable: { date: drop.date, dropMenuId: drop.id },
  })));
  if (!menu) return dropMeals;

  const orderable = { date: menu.date, dropMenuId: null };
  const products = (menu.categories ?? []).flatMap((category) => (category.products ?? []).map((product): MenuMeal => ({
    id: product.id,
    name: product.name,
    vendor: vendorLabel(product.vendorName),
    price: product.price,
    image: FALLBACK_IMAGE,
    remaining: product.remainingQuantity,
    soldOut: product.soldOut || product.remainingQuantity <= 0,
    categoryId: category.id,
    categoryName: category.name,
    deliveryLabel: product.pickupWindow,
    orderable,
  })));
  const dishes = (menu.dishes ?? []).map((dish): MenuMeal => ({
    id: dish.id,
    name: dish.name,
    vendor: vendorLabel(dish.vendorName),
    price: dish.fixedPrice,
    image: dish.imageUrl || FALLBACK_IMAGE,
    description: dish.description || undefined,
    ingredients: dish.ingredientsText || undefined,
    remaining: dish.remainingQuantity,
    soldOut: dish.isSoldOut || dish.remainingQuantity <= 0,
    categoryId: "cooked-meals",
    categoryName: COOKED_MEALS,
    deliveryLabel: dish.pickupWindow,
    orderable,
  }));
  return [...dropMeals, ...dishes, ...products];
}

async function getHubMenu(zone: { zoneId: string; hubId?: string } | null): Promise<DailyMenu | null> {
  if (!zone) return null;
  // Zones saved on the device before hubs were stored don't have one yet
  const hubId = zone.hubId ?? (await zoneService.getZoneById(zone.zoneId)).hubId;
  if (!hubId) return null;
  try {
    return (await customerApiClient.get<DailyMenu>("/api/v1/catalog/today", { params: { hubId } })).data;
  } catch (error) {
    // The backend shows this menu to signed-in customers only; guests still get the drops
    if (axios.isAxiosError(error) && error.response?.status === 401) return null;
    throw error;
  }
}
