import { riderApiClient } from "@/lib/api/riderApiClient";
import type { Coordinates } from "@/lib/map-location";
import { BatchDetails, FailureReason, PickupManifest } from "@/types/rider";

export const deliveryService = {
  /** The batches this rider still has to work on. */
  getMyBatches: async (): Promise<BatchDetails[]> => (await riderApiClient.get("/api/v1/rider/delivery/my-batches")).data,

  arriveAtHub: async (batchId: string) => { await riderApiClient.post(`/api/v1/riders/assignments/${batchId}/arrive`); },

  getManifest: async (batchId: string): Promise<PickupManifest> =>
    (await riderApiClient.get(`/api/v1/riders/assignments/${batchId}/manifest`)).data,

  /** Starts the route if the rider counted as many packages as the hub packed. */
  confirmPickup: async (batchId: string, verifiedPackageCount: number) => {
    await riderApiClient.post(`/api/v1/riders/assignments/${batchId}/pickup`, { verifiedPackageCount });
  },

  /** Only the customer of this order and operations can see it. */
  sharePosition: async (location: Coordinates, orderId: string) => {
    await riderApiClient.put("/api/v1/rider/delivery/position", { location, orderId });
  },

  /** Also tells the customer that the rider is at the door. */
  arriveAtCustomer: async (orderId: string) => { await riderApiClient.post(`/api/v1/rider/delivery/orders/${orderId}/arrived`); },

  confirmDelivery: async (orderId: string, code: string) => {
    await riderApiClient.post(`/api/v1/rider/delivery/orders/${orderId}/verify`, { pin: code });
  },

  reportFailure: async (orderId: string, failure: { reason: FailureReason; notes: string; returnedToHub: boolean }) => {
    await riderApiClient.post(`/api/v1/rider/delivery/orders/${orderId}/failed`, failure);
  },
};
