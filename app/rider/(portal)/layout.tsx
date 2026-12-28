"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoadState } from "@/components/rider/common/LoadState";
import { RiderHeader } from "@/components/rider/header/RiderHeader";
import { BottomNavigation } from "@/components/rider/navigation/BottomNavigation";
import { NAV_ITEMS } from "@/components/rider/navigation/nav-items";
import { PortalSidebar } from "@/components/rider/sidebar/PortalSidebar";
import { useRiderAuth } from "@/context/RiderAuthContext";

export default function RiderPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { rider, error, isLoading, logout, refresh } = useRiderAuth();
  const isSignedOut = !rider && !isLoading && !error;

  useEffect(() => {
    if (isSignedOut) router.replace("/rider/login");
  }, [isSignedOut, router]);

  if (!rider) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-black p-4">
        <LoadState error={error} onRetry={refresh} />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[100dvh] bg-gray-50 dark:bg-black overflow-hidden font-sans">
      <RiderHeader />
      <div className="flex flex-1 min-h-0">
        <PortalSidebar label="Rider" items={NAV_ITEMS} onLogout={logout} />
        <main className="flex-1 overflow-y-auto overscroll-y-contain">
          <div className="p-4 lg:p-6 max-w-5xl mx-auto w-full">{children}</div>
        </main>
      </div>
      <BottomNavigation label="Rider" items={NAV_ITEMS} />
    </div>
  );
}
