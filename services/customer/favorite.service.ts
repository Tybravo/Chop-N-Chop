import axios from "axios";
import { customerApiClient, customerSession } from "@/lib/api/customerApiClient";

export interface Favorite {
  dishId: string;
  name: string;
  /** Missing if the backend doesn't know it. */
  vendorName: string | null;
  imageUrl: string | null;
}

const URL = "/api/v1/user/favorites";
const DEVICE_KEY = "chopnchop_favorites";

function onDevice(): Favorite[] {
  try {
    return JSON.parse(localStorage.getItem(DEVICE_KEY) || "[]");
  } catch {
    return [];
  }
}

const keepOnDevice = (favorites: Favorite[]) => localStorage.setItem(DEVICE_KEY, JSON.stringify(favorites));

/** Moves what the customer liked before signing in to their account. */
async function moveToAccount() {
  // Oldest first, so that they keep their order
  for (const { dishId } of onDevice().reverse()) {
    try {
      await customerApiClient.put(`${URL}/${dishId}`);
    } catch (error) {
      // A meal that is gone is dropped. Without an answer the next visit tries again.
      if (!axios.isAxiosError(error) || error.response?.status !== 400) return;
    }
    keepOnDevice(onDevice().filter((favorite) => favorite.dishId !== dishId));
  }
}

/** Favorites are kept in the account, or on the device for customers without one. Newest first. */
export const favoriteService = {
  list: async (): Promise<Favorite[]> => {
    if (!customerSession.exists()) return onDevice();
    await moveToAccount();
    return (await customerApiClient.get<Favorite[]>(URL)).data;
  },

  add: async (favorite: Favorite): Promise<void> => {
    if (customerSession.exists()) await customerApiClient.put(`${URL}/${favorite.dishId}`);
    else keepOnDevice([favorite, ...onDevice().filter(({ dishId }) => dishId !== favorite.dishId)]);
  },

  remove: async (dishId: string): Promise<void> => {
    if (customerSession.exists()) await customerApiClient.delete(`${URL}/${dishId}`);
    else keepOnDevice(onDevice().filter((favorite) => favorite.dishId !== dishId));
  },
};
