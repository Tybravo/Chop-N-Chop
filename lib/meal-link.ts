import type { MenuMeal } from "@/services/customer/menu.service";

export const DROP_PARAM = "drop";

/** A cooked meal gets a new ID in every drop, so its page uses the one that stays the same. */
const refOf = (meal: MenuMeal) => meal.dishId ?? meal.id;

export const isMeal = (meal: MenuMeal, ref: string) => refOf(meal) === ref;

export const pageOf = (ref: string) => `/customer/meals/${ref}`;

export const mealPage = (meal: MenuMeal) => pageOf(refOf(meal));

/** Leads to the meal in the same drop, so that whoever gets it sees the same delivery day. */
export const mealLink = (meal: MenuMeal) =>
  mealPage(meal) + (meal.orderable.dropMenuId ? `?${DROP_PARAM}=${meal.orderable.dropMenuId}` : "");
