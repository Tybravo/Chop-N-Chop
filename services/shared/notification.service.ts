import type { AxiosInstance } from "axios";

export interface PortalNotification {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

/** The notifications of whoever is signed in to that portal. */
export const notificationsVia = (client: AxiosInstance) => ({
  getAll: async (): Promise<PortalNotification[]> => (await client.get("/api/v1/notifications")).data,
  markAllAsRead: async () => { await client.patch("/api/v1/notifications/read-all"); },
});

export type NotificationService = ReturnType<typeof notificationsVia>;
