"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { HubHeader } from "@/components/hub/header/HubHeader";
import { HubPicker } from "@/components/hub/HubPicker";
import { HUB_NAV_ITEMS } from "@/components/hub/navigation/nav-items";
import { LoadState } from "@/components/rider/common/LoadState";
import { BottomNavigation } from "@/components/rider/navigation/BottomNavigation";
import { PortalSidebar } from "@/components/rider/sidebar/PortalSidebar";
import { useHubAuth } from "@/context/HubAuthContext";
import { HubDropProvider } from "@/context/HubDropContext";

export default function HubPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { work, error, isLoading, logout, refresh } = useHubAuth();
  const isSignedOut = !work && !isLoading && !error;

  useEffect(() => {
    if (isSignedOut) router.replace("/hub/login");
  }, [isSignedOut, router]);

  if (!work) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-black p-4">
        <LoadState error={error} onRetry={refresh} />
        {error && <button type="button" onClick={logout} className="block mx-auto mt-6 text-sm font-medium text-[#FC6B31] hover:text-[#e35014]">Logout</button>}
      </div>
    );
  }

  const items = work.hub ? HUB_NAV_ITEMS : [];
  return (
    <div className="flex flex-col h-[100dvh] bg-gray-50 dark:bg-black overflow-hidden font-sans">
      <HubHeader />
      <div className="flex flex-1 min-h-0">
        <PortalSidebar label="Hub" items={items} onLogout={logout} />
        <main className="flex-1 overflow-y-auto overscroll-y-contain">
          <div className="p-4 lg:p-6 max-w-5xl mx-auto w-full">
            {work.hub ? <HubDropProvider>{children}</HubDropProvider> : <HubPicker hubs={work.hubs} />}
          </div>
        </main>
      </div>
      {work.hub && <BottomNavigation label="Hub" items={items} />}
    </div>
  );
}
