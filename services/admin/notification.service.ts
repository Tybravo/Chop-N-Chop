import { adminApiClient } from "@/lib/api/adminApiClient";
import { notificationsVia } from "@/services/shared/notification.service";

export const adminNotifications = notificationsVia(adminApiClient);
