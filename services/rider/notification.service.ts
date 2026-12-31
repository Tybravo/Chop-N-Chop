import { riderApiClient } from "@/lib/api/riderApiClient";
import { notificationsVia } from "@/services/shared/notification.service";

export const riderNotifications = notificationsVia(riderApiClient);
