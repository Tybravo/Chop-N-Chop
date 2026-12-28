"use client";

import { InstallAppButton } from "@/components/install/InstallAppButton";
import { useInstallApp } from "@/hooks/useInstallApp";
import { APP_TITLES } from "@/lib/apps";

/** For the home page of customers, vendors and riders. Their other pages don't offer the app. */
export function InstallAppBanner() {
  const { app, way } = useInstallApp();
  if (!app || !way) return null;
  return (
    <aside aria-label="Get the app" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange-200 dark:border-orange-900 bg-orange-50 dark:bg-orange-950/30 px-4 py-3">
      <p className="text-sm text-gray-700 dark:text-gray-200">Open Chop&apos;n Chop faster with the {app === "customer" ? "app" : APP_TITLES[app]} on your phone or computer.</p>
      <InstallAppButton />
    </aside>
  );
}
