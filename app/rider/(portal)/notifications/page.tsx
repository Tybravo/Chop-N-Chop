"use client";

import { NotificationList } from "@/components/notifications/NotificationList";
import { riderNotifications } from "@/services/rider/notification.service";

export default function RiderNotificationsPage() {
  return <NotificationList service={riderNotifications} news="News about your batches and your account shows up here." />;
}
