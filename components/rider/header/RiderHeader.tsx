"use client";

import Image from "next/image";
import Link from "next/link";
import { Bell, Bike } from "lucide-react";
import { SafeAvatar } from "@/components/SafeAvatar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { useRiderAuth } from "@/context/RiderAuthContext";
import { useLoad } from "@/hooks/useLoad";
import { RIDER_STATUS } from "@/lib/rider-labels";
import { notificationService } from "@/services/rider/notification.service";

export function RiderHeader() {
  const { rider } = useRiderAuth();
  const { data: notifications } = useLoad(notificationService.getAll, 60000);
  const unread = notifications?.filter((notification) => !notification.isRead).length ?? 0;

  return (
    <header className="h-16 shrink-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <Link href="/rider/home" className="flex items-center gap-2.5" aria-label="Rider home">
          <Image src="/logo_icon.png" alt="" width={40} height={40} className="w-7 h-7 md:w-9 md:h-9 object-contain" priority />
          <Image src="/Chopnchop.png" alt="Chop n Chop" width={120} height={28} className="hidden sm:block w-auto h-5 md:h-[26px] object-contain mt-1" priority />
        </Link>
        <span className="flex items-center gap-2 px-3 py-1 bg-orange-50 dark:bg-orange-950/30 text-[#FC6B31] rounded-full text-sm font-medium border border-orange-100 dark:border-orange-900">
          <Bike className="w-4 h-4" />
          Rider
        </span>
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        {rider && <StatusChip {...RIDER_STATUS[rider.status]} />}
        <ThemeToggle />
        <Link href="/rider/notifications" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"} className="relative p-2 text-gray-600 dark:text-gray-300 hover:text-[#FC6B31] transition-colors">
          <Bell className="w-6 h-6" />
          {unread > 0 && <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-gray-900" />}
        </Link>
        <Link href="/rider/profile" aria-label="Your profile" className="relative h-9 w-9 rounded-full overflow-hidden border-2 border-gray-200 hover:border-[#FC6B31] transition-colors hidden sm:block">
          <SafeAvatar src={rider?.profilePictureUrl || "/avatar-placeholder.svg"} alt="" fill sizes="36px" className="object-cover" />
        </Link>
      </div>
    </header>
  );
}
