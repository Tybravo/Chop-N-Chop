import { riderApiClient } from "@/lib/api/riderApiClient";
import { IncidentType, RiderReport } from "@/types/rider";

export const reportService = {
  /** Operations get it by email and see it on their riders page. */
  send: async (report: { batchId?: string; incidentType: IncidentType; notes: string; evidenceUrl?: string }) => {
    await riderApiClient.post("/api/v1/riders/incidents", report);
  },

  getMine: async (): Promise<RiderReport[]> => (await riderApiClient.get("/api/v1/riders/incidents")).data,
};
