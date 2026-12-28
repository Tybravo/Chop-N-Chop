import { riderApiClient } from "@/lib/axios";

export interface RiderNotification {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export const notificationService = {
  getAll: async (): Promise<RiderNotification[]> => (await riderApiClient.get("/api/v1/notifications")).data,
  markAllAsRead: async () => { await riderApiClient.patch("/api/v1/notifications/read-all"); },
};
