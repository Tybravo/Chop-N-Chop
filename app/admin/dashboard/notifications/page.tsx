"use client";

import { NotificationList } from "@/components/notifications/NotificationList";
import { adminNotifications } from "@/services/admin/notification.service";

export default function AdminNotificationsPage() {
  return <NotificationList service={adminNotifications} news="New vendor applications and problems with drops show up here." />;
}
