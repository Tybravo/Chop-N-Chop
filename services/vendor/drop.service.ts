import { vendorApiClient } from "@/services/vendor/auth.service";
import { mealService } from "@/services/vendor/meal.service";
import type { VendorDish } from "@/types/vendor";

/** What this vendor sells in a drop. */
export interface VendorDropMeal {
  id: string;
  dishId: string;
  dishName: string;
  imageUrl: string | null;
  priceOverride: number | null;
  /** How many can be sold, including the ones already sold. */
  hardCapQty: number;
  soldQty: number;
}

/** Times are in Lagos time, without a zone. */
export interface VendorDrop {
  dropMenuId: string;
  category: string;
  status: string;
  deliveryDate: string;
  ordersOpenAt: string | null;
  ordersCloseAt: string | null;
  vendorsArriveBy: string | null;
  acceptsMeals: boolean;
  meals: VendorDropMeal[];
}

const DROPS = "/api/v1/vendor/drops";
const DISHES_PER_CALL = 100;

export const vendorDropService = {
  /** The drops of today and later, the next one first. */
  getDrops: async (): Promise<VendorDrop[]> => (await vendorApiClient.get(DROPS)).data.data,

  addMeal: async (dropMenuId: string, dishId: string, quantity: number): Promise<void> => {
    await vendorApiClient.post(`${DROPS}/${dropMenuId}/meals`, { dishId, hardCapQty: quantity });
  },

  /** Refused below what is already sold. */
  changeQuantity: async (mealId: string, quantity: number): Promise<void> => {
    await vendorApiClient.patch(`${DROPS}/meals/${mealId}`, { hardCapQty: quantity });
  },

  /** All of the vendor's meals, to choose from. */
  getDishes: async (): Promise<VendorDish[]> => {
    const dishes: VendorDish[] = [];
    for (let page = 0; ; page++) {
      const { content, last } = await mealService.getVendorDishesPage(page, DISHES_PER_CALL);
      dishes.push(...content);
      if (last || content.length === 0) return dishes;
    }
  },
};
