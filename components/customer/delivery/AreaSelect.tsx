"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import { useLoad } from "@/hooks/useLoad";
import { zoneService, type Zone } from "@/services/customer/zone.service";

const loadAreas = async () => (await zoneService.getAllZones()).filter((zone) => !zone.status || zone.status.toUpperCase() === "ACTIVE");

interface AreaSelectProps {
  id: string;
  zoneId?: string;
  onChange: (zone: Zone) => void;
}

/** The areas we deliver to. */
export function AreaSelect({ id, zoneId, onChange }: AreaSelectProps) {
  const { data: zones, isLoading } = useLoad(loadAreas, LIVE_MS);
  const isKnown = zones?.some((zone) => zone.id === zoneId);
  return (
    <select
      id={id}
      value={isKnown ? zoneId : ""}
      disabled={isLoading}
      onChange={(e) => {
        const zone = zones?.find((found) => found.id === e.target.value);
        if (zone) onChange(zone);
      }}
      className="w-full bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-700 rounded-xl px-4 py-3.5 text-[14px] text-gray-900 dark:text-white focus:outline-none focus:border-[#FC6B31] transition-colors"
    >
      <option value="" disabled>{isLoading ? "Loading areas..." : "Choose your area"}</option>
      {zones?.map((zone) => <option key={zone.id} value={zone.id}>{zone.name}</option>)}
    </select>
  );
}
