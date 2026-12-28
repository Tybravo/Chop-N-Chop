import { customerApiClient } from "@/lib/api/customerApiClient";
import { zoneService } from "@/services/customer/zone.service";
import type { Orderable } from "@/store/useCartStore";

export const FALLBACK_IMAGE = "/hero-food-illustration.png";
const UNKNOWN_VENDOR = "Chop n' Chop Kitchen";
/** Vendors choose these as well, but the delivery window says it better. */
const MEAL_TIMES = ["breakfast", "lunch", "dinner"];

/** A meal or product that can be put in the cart. */
export interface MenuMeal {
  id: string;
  /** The same in every drop. Missing for products. */
  dishId?: string;
  name: string;
  vendor: string;
  vendorId?: string;
  price: number;
  /** For the pack of each meal, on top of its price. */
  packagingFee: number;
  image: string;
  description?: string;
  ingredients?: string;
  servings?: number;
  allergens: string[];
  categories: string[];
  rating?: number;
  ratingCount: number;
  remaining: number;
  soldOut: boolean;
  orderable: Orderable;
}

export interface DropSlot {
  id: string;
  startTime: string;
  endTime: string;
  full: boolean;
  /** Orders that still fit in. */
  remaining: number;
  capacity: number;
}

/** What drops and the hub's menu tell about a cooked meal. */
interface DishDetails {
  dishId: string | null;
  vendorId: string | null;
  vendorName: string | null;
  imageUrl: string | null;
  description: string | null;
  ingredientsText: string | null;
  servings: number | null;
  allergens: string[] | null;
  tags: string[] | null;
}

interface DropMeal extends DishDetails {
  id: string;
  name: string;
  currentPrice: number;
  packagingFee: number | null;
  remainingQty: number;
  soldOut: boolean;
  rating: number | null;
  ratingCount: number;
}

export interface Drop {
  id: string;
  date: string;
  category: string | null;
  openTime: string | null;
  /** The last moment that orders are accepted. */
  closeTime: string | null;
  status: string;
  meals: DropMeal[];
  slots: DropSlot[];
}

interface DailyMenu {
  date: string;
  dropMenuId: string | null;
  packagingFee: number | null;
  categories: {
    name: string;
    products: { id: string; name: string; price: number; vendorId: string | null; vendorName: string; remainingQuantity: number }[] | null;
  }[];
  dishes: (DishDetails & { id: string; name: string; fixedPrice: number; remainingQuantity: number })[];
}

type Zone = { zoneId: string; hubId?: string } | null;

/** Turns "13:30:00" into "1:30 PM". */
export function formatTime(time: string): string {
  const [hour, minute] = time.split(":").map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`;
}

export const slotLabel = (slot: DropSlot) => `${formatTime(slot.startTime)} - ${formatTime(slot.endTime)}`;

/** Times without a zone from the backend are in Lagos time, whatever the customer's device is set to. */
export const lagosTime = (value: string) => new Date(`${value}+01:00`);

/** The date in Lagos as YYYY-MM-DD, today or some days from now. */
export const lagosToday = (daysAhead = 0) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date(Date.now() + daysAhead * 86_400_000));

/** The backend sends a shortened ID when it doesn't know the vendor's name. */
export const vendorLabel = (name?: string | null) => (!name || name.startsWith("Vendor ID") ? UNKNOWN_VENDOR : name);

const SHARED_FOR_MS = 10_000;
let latest: { at: number; drops: Promise<Drop[]> } | null = null;

/** The drops of today and the coming two weeks, earliest first. Parts of a page that ask at the same time share one answer. */
export function getDrops(): Promise<Drop[]> {
  if (latest && Date.now() - latest.at < SHARED_FOR_MS) return latest.drops;
  return getLatestDrops();
}

/** For checkout, where an answer of a few seconds ago isn't good enough. */
export function getLatestDrops(): Promise<Drop[]> {
  const drops = loadDrops();
  latest = { at: Date.now(), drops };
  drops.catch(() => { latest = null; });
  return drops;
}

async function loadDrops(): Promise<Drop[]> {
  const [today, upcoming] = await Promise.all([
    customerApiClient.get<Drop[]>("/api/v1/drops/today"),
    customerApiClient.get<Drop[]>("/api/v1/drops/upcoming"),
  ]);
  return [...today.data, ...upcoming.data]
    .map((drop) => ({ ...drop, slots: [...drop.slots].sort((a, b) => a.startTime.localeCompare(b.startTime)) }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

const fromDish = (dish: DishDetails) => ({
  dishId: dish.dishId ?? undefined,
  vendor: vendorLabel(dish.vendorName),
  vendorId: dish.vendorId ?? undefined,
  image: dish.imageUrl || FALLBACK_IMAGE,
  description: dish.description || undefined,
  ingredients: dish.ingredientsText || undefined,
  servings: dish.servings ?? undefined,
  allergens: dish.allergens ?? [],
  categories: (dish.tags ?? []).map((tag) => tag.trim()).filter((tag) => tag && !MEAL_TIMES.includes(tag.toLowerCase())),
});

export const mealsOf = (drop: Drop): MenuMeal[] => drop.meals.map((meal) => ({
  ...fromDish(meal),
  id: meal.id,
  name: meal.name,
  price: meal.currentPrice,
  packagingFee: meal.packagingFee ?? 0,
  rating: meal.rating ?? undefined,
  ratingCount: meal.ratingCount ?? 0,
  remaining: meal.remainingQty,
  soldOut: meal.soldOut,
  orderable: { date: drop.date, dropMenuId: drop.id },
}));

/** What the hub of the customer's area adds to a drop. Empty as long as no area is chosen. */
export async function getHubMeals(drop: Pick<Drop, "id" | "date">, zone: Zone): Promise<MenuMeal[]> {
  const menu = await getHubMenu(zone, drop.date);
  if (!menu || (menu.dropMenuId && menu.dropMenuId !== drop.id)) return [];

  const orderable = { date: menu.date, dropMenuId: menu.dropMenuId ?? null };
  const dishes = menu.dishes.map((dish): MenuMeal => ({
    ...fromDish(dish),
    id: dish.id,
    name: dish.name,
    price: dish.fixedPrice,
    packagingFee: menu.packagingFee ?? 0,
    ratingCount: 0,
    remaining: dish.remainingQuantity,
    soldOut: dish.remainingQuantity <= 0,
    orderable,
  }));
  const products = menu.categories.flatMap((category) => (category.products ?? []).map((product): MenuMeal => ({
    id: product.id,
    name: product.name,
    vendor: vendorLabel(product.vendorName),
    vendorId: product.vendorId ?? undefined,
    price: product.price,
    packagingFee: 0,
    image: FALLBACK_IMAGE,
    allergens: [],
    categories: [category.name],
    ratingCount: 0,
    remaining: product.remainingQuantity,
    soldOut: product.remainingQuantity <= 0,
    orderable,
  })));
  return [...dishes, ...products];
}

/** Everything that can be ordered with one drop. */
export const getMenu = async (drop: Drop, zone: Zone): Promise<MenuMeal[]> => [...mealsOf(drop), ...await getHubMeals(drop, zone)];

async function getHubMenu(zone: Zone, date: string): Promise<DailyMenu | null> {
  if (!zone) return null;
  // Zones saved on the device before hubs were stored don't have one yet
  const hubId = zone.hubId ?? (await zoneService.getZoneById(zone.zoneId)).hubId;
  if (!hubId) return null;
  return (await customerApiClient.get<DailyMenu>("/api/v1/catalog/today", { params: { hubId, date } })).data;
}
