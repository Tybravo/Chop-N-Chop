"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import { MapPin } from "lucide-react";
import { LoadState } from "@/components/rider/common/LoadState";
import { useLoad } from "@/hooks/useLoad";
import { customerApiClient } from "@/lib/api/customerApiClient";

interface Hub {
  id: string;
  name?: string;
  address?: string;
  city?: string;
  state?: string;
}

async function loadHubs(): Promise<Hub[]> {
  const { data } = await customerApiClient.get("/api/v1/hubs/active");
  const hubs = data?.data ?? data;
  return Array.isArray(hubs) ? hubs : [];
}

/** The hubs that orders go out from. */
export function HubList() {
  const { data: hubs, error, reload } = useLoad(loadHubs, LIVE_MS);
  if (!hubs) return <LoadState error={error} onRetry={reload} />;
  if (hubs.length === 0) return <p className="text-[13px] text-gray-500 dark:text-gray-400">There are no active hubs right now.</p>;
  return (
    <ul className="space-y-3">
      {hubs.map((hub) => (
        <li key={hub.id} className="flex items-center gap-3 rounded-[20px] border border-gray-100 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <MapPin className="h-5 w-5 shrink-0 text-gray-400" aria-hidden="true" />
          <div className="min-w-0">
            <h3 className="text-[14px] font-bold text-gray-900 dark:text-white">{hub.name || "Hub"}</h3>
            <p className="text-[13px] text-gray-500 dark:text-gray-400">{[hub.address, hub.city, hub.state].filter(Boolean).join(", ") || "Address unavailable"}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
