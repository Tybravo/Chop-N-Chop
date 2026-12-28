import { customerApiClient, customerSession } from "@/lib/api/customerApiClient";
import type { Coordinates } from "@/lib/map-location";

export interface AddressDetails {
  /** For example "Home". */
  label: string;
  address: string;
  zoneId: string;
  /** The door, if the customer marked it on the map. */
  location: Coordinates | null;
}

export interface SavedAddress extends AddressDetails {
  id: string;
}

const URL = "/api/v1/user/addresses";
const DEVICE_KEY = "chopnchop_addresses";
export const MOST_ADDRESSES = 10;

function onDevice(): SavedAddress[] {
  try {
    return JSON.parse(localStorage.getItem(DEVICE_KEY) || "[]");
  } catch {
    return [];
  }
}

const keepOnDevice = (addresses: SavedAddress[]) => localStorage.setItem(DEVICE_KEY, JSON.stringify(addresses));

/** Addresses are kept in the account, or on the device for customers without one. Newest first. */
export const addressService = {
  list: async (): Promise<SavedAddress[]> =>
    customerSession.exists() ? (await customerApiClient.get<SavedAddress[]>(URL)).data : onDevice(),

  add: async (details: AddressDetails): Promise<void> => {
    if (customerSession.exists()) await customerApiClient.post(URL, details);
    else keepOnDevice([{ ...details, id: crypto.randomUUID() }, ...onDevice()].slice(0, MOST_ADDRESSES));
  },

  change: async (id: string, details: AddressDetails): Promise<void> => {
    if (customerSession.exists()) await customerApiClient.put(`${URL}/${id}`, details);
    else keepOnDevice(onDevice().map((saved) => (saved.id === id ? { ...details, id } : saved)));
  },

  remove: async (id: string): Promise<void> => {
    if (customerSession.exists()) await customerApiClient.delete(`${URL}/${id}`);
    else keepOnDevice(onDevice().filter((saved) => saved.id !== id));
  },
};
