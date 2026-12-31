"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import { useLoad } from "@/hooks/useLoad";
import { LIVE_MS } from "@/hooks/useRefresh";
import type { NotificationService } from "@/services/shared/notification.service";

/** Shows a red dot only while something is unread. */
export function NotificationBell({ href, service }: { href: string; service: NotificationService }) {
  const { data } = useLoad(service.getAll, LIVE_MS);
  const unread = data?.filter((notification) => !notification.isRead).length ?? 0;

  return (
    <Link href={href} aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"} className="relative p-2 text-gray-600 dark:text-gray-300 hover:text-[#FC6B31] transition-colors">
      <Bell className="w-6 h-6" />
      {unread > 0 && <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-gray-900" />}
    </Link>
  );
}
