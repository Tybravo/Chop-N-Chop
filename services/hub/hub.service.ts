import { hubApiClient } from "@/lib/api/hubApiClient";
import { DropoffPayload, ExpectedDropoffs, Hub, HubBatch, HubDrop, PackingOrder } from "@/types/hub";

export const hubService = {
  getHubs: async (): Promise<Hub[]> => (await hubApiClient.get("/api/v1/hubs/active")).data,

  getTodaysDrops: async (): Promise<HubDrop[]> => {
    const drops: HubDrop[] = (await hubApiClient.get("/api/v1/drops/today")).data;
    return drops
      .filter((drop) => drop.status !== "DRAFT")
      .sort((a, b) => (a.closeTime ?? "").localeCompare(b.closeTime ?? ""));
  },

  getExpected: async (hubId: string, dropMenuId: string): Promise<ExpectedDropoffs> =>
    (await hubApiClient.get("/api/v1/hub/receiving", { params: { hubId, dropMenuId } })).data.data,

  logDropoff: async (payload: DropoffPayload) => {
    await hubApiClient.post("/api/v1/hub/receiving", payload);
  },

  getOrders: async (hubId: string, dropMenuId: string): Promise<PackingOrder[]> =>
    (await hubApiClient.get("/api/v1/hub/consolidation/orders", { params: { hubId, dropMenuId } })).data.data,

  pack: async (orderId: string, packageCount: number) => {
    await hubApiClient.post(`/api/v1/hub/consolidation/orders/${orderId}`, { packageCount });
  },

  getBatches: async (hubId: string, dropMenuId: string): Promise<HubBatch[]> =>
    (await hubApiClient.get("/api/v1/hub/batches", { params: { hubId, dropMenuId } })).data.data,
};
