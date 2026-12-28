"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import { useState } from "react";
import { Bike } from "lucide-react";
import { BatchesTab } from "@/components/admin/riders/BatchesTab";
import { IncidentsTab } from "@/components/admin/riders/IncidentsTab";
import { LiveMapTab } from "@/components/admin/riders/LiveMapTab";
import { RidersTab } from "@/components/admin/riders/RidersTab";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { useLoad } from "@/hooks/useLoad";
import { riderService } from "@/services/admin/rider.service";

const TABS = ["Riders", "Batches", "Live map", "Problems"] as const;

export default function RidersPage() {
  const { data: riders, error, reload } = useLoad(riderService.getRiders, LIVE_MS);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Riders");

  if (!riders) return <LoadState error={error} onRetry={reload} />;
  const working = riders.filter((rider) => rider.status === "ONLINE" || rider.status === "ON_DELIVERY").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Dispatch Riders</h1>
        <span className="flex items-center gap-2 px-3 py-1 bg-orange-50 dark:bg-orange-950/30 text-[#FC6B31] rounded-full text-sm font-medium border border-orange-100 dark:border-orange-900">
          <Bike className="w-4 h-4" />
          {working} Active
        </span>
      </div>
      <Notice text={error} />
      <div role="tablist" aria-label="Riders and deliveries" className="flex gap-6 border-b border-gray-200 dark:border-gray-800">
        {TABS.map((name) => (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={name === tab}
            onClick={() => setTab(name)}
            className={`pb-3 text-sm font-medium border-b-2 -mb-px transition-colors ${name === tab ? "border-[#FC6B31] text-[#FC6B31]" : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"}`}
          >
            {name}
          </button>
        ))}
      </div>
      {tab === "Riders" && <RidersTab riders={riders} onChanged={reload} />}
      {tab === "Batches" && <BatchesTab riders={riders} onChanged={reload} />}
      {tab === "Live map" && <LiveMapTab />}
      {tab === "Problems" && <IncidentsTab />}
    </div>
  );
}
