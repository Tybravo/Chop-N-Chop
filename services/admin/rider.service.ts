import { adminApiClient } from "@/lib/api/adminApiClient";
import { BatchApplication, BatchDetails, Incident, IncidentStatus, RiderOnTheRoad, RiderProfile } from "@/types/rider";

const DELIVERY = "/api/v1/admin/delivery";

export const riderService = {
  getRiders: async (): Promise<RiderProfile[]> => (await adminApiClient.get("/api/v1/admin/riders")).data,

  /** Feedback is needed for a rejection; the rider gets it by email. */
  review: async (riderId: string, approve: boolean, feedback?: string) => {
    await adminApiClient.post(`/api/v1/admin/riders/${riderId}/verify`, { approve, feedback });
  },

  getBatches: async (date: string): Promise<BatchDetails[]> =>
    (await adminApiClient.get(`${DELIVERY}/batches`, { params: { date } })).data,

  getRidersOnTheRoad: async (): Promise<RiderOnTheRoad[]> => (await adminApiClient.get(`${DELIVERY}/on-the-road`)).data,

  /** Groups the paid orders that aren't in a batch yet. */
  generateBatches: async () => { await adminApiClient.post(`${DELIVERY}/generate-batches`); },

  getApplications: async (batchId: string): Promise<BatchApplication[]> =>
    (await adminApiClient.get(`${DELIVERY}/batches/${batchId}/applications`)).data,

  approveApplication: async (id: string) => { await adminApiClient.post(`${DELIVERY}/applications/${id}/approve`); },

  declineApplication: async (id: string, reason: string) => {
    await adminApiClient.post(`${DELIVERY}/applications/${id}/decline`, null, { params: { reason } });
  },

  assignRider: async (batchId: string, riderId: string) => {
    await adminApiClient.patch(`${DELIVERY}/batches/${batchId}/assign`, { riderId });
  },

  /** Without a status: everything that still has to be handled. */
  getIncidents: async (status?: IncidentStatus): Promise<Incident[]> =>
    (await adminApiClient.get(`${DELIVERY}/incidents`, { params: { status, size: 100 } })).data.content,

  handleIncident: async (id: string, status: IncidentStatus, note?: string) => {
    await adminApiClient.patch(`${DELIVERY}/incidents/${id}`, { status, note });
  },
};
