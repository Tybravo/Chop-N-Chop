import type { MenuMeal } from "@/services/customer/menu.service";

export const SORTS = ["Recommended", "Top rated", "Price: low to high", "Price: high to low"] as const;
export type Sort = (typeof SORTS)[number];

export const ALL = "All";

export interface MenuFilter {
  query: string;
  category: string;
  sort: Sort;
  /** Null for no limit. */
  minPrice: number | null;
  maxPrice: number | null;
}

export const NO_FILTER: MenuFilter = { query: "", category: ALL, sort: "Recommended", minPrice: null, maxPrice: null };

const ORDER: Record<Sort, (a: MenuMeal, b: MenuMeal) => number> = {
  "Recommended": () => 0,
  "Top rated": (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.ratingCount - a.ratingCount,
  "Price: low to high": (a, b) => a.price - b.price,
  "Price: high to low": (a, b) => b.price - a.price,
};

/** Meals that fit, with the sold out ones last. */
export function filterMeals(meals: MenuMeal[], { query, category, sort, minPrice, maxPrice }: MenuFilter): MenuMeal[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return meals
    .filter((meal) => {
      const text = [meal.name, meal.vendor, meal.description, meal.ingredients, ...meal.categories].join(" ").toLowerCase();
      return words.every((word) => text.includes(word))
        && (category === ALL || meal.categories.includes(category))
        && meal.price >= (minPrice ?? 0) && meal.price <= (maxPrice ?? Infinity);
    })
    .sort((a, b) => Number(a.soldOut) - Number(b.soldOut) || ORDER[sort](a, b));
}

/** What is on sale, most frequent first. */
export function categoriesOf(meals: MenuMeal[]): string[] {
  const counts = new Map<string, number>();
  meals.flatMap((meal) => meal.categories).forEach((name) => counts.set(name, (counts.get(name) ?? 0) + 1));
  return [...counts].sort((a, b) => b[1] - a[1]).map(([name]) => name);
}

export const categoryOptions = (meals: MenuMeal[]) => [ALL, ...categoriesOf(meals)].map((name) => ({ id: name, label: name }));
