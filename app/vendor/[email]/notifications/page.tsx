"use client";

import { NotificationList } from "@/components/notifications/NotificationList";
import { vendorNotifications } from "@/services/vendor/notification.service";

export default function VendorNotificationsPage() {
  return <NotificationList service={vendorNotifications} news="News about your drops, drop-offs and payments shows up here." />;
}
