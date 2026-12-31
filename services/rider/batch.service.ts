import { riderApiClient } from "@/lib/api/riderApiClient";
import { BatchApplication, RiderBatch } from "@/types/rider";

export const batchService = {
  getAvailable: async (): Promise<RiderBatch[]> => (await riderApiClient.get("/api/v1/riders/batches/available")).data.data,

  /** The position is optional; it tells operations how far the rider is from the hub. */
  apply: async (batchId: string, position?: GeolocationCoordinates) => {
    await riderApiClient.post("/api/v1/riders/batches/apply", {
      batchId,
      currentLatitude: position?.latitude,
      currentLongitude: position?.longitude,
    });
  },

  getApplications: async (): Promise<BatchApplication[]> =>
    (await riderApiClient.get("/api/v1/riders/batches/applications")).data.data,

  withdraw: async (applicationId: string) => {
    await riderApiClient.delete(`/api/v1/riders/batches/applications/${applicationId}`);
  },
};
