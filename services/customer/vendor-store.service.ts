import { customerApiClient } from "@/lib/api/customerApiClient";

export interface VendorStore {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  pictureUrl: string | null;
  rating: number | null;
  ratingCount: number;
}

export const getVendorStore = async (vendorId: string): Promise<VendorStore> =>
  (await customerApiClient.get<VendorStore>(`/api/v1/catalog/vendors/${encodeURIComponent(vendorId)}`)).data;
