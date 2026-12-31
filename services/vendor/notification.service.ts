import { vendorApiClient } from "@/services/vendor/auth.service";
import { notificationsVia } from "@/services/shared/notification.service";

export const vendorNotifications = notificationsVia(vendorApiClient);
