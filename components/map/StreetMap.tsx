"use client";

import dynamic from "next/dynamic";
import { Bike, House, Warehouse } from "lucide-react";

const Loading = () => <div className="h-72 rounded-2xl bg-gray-100 dark:bg-zinc-800 animate-pulse" role="status" aria-label="Loading the map" />;

// The map library is large, so only pages that show a map load it
export const StreetMap = dynamic(() => import("./MapView"), { ssr: false, loading: Loading });
export const MapMarker = dynamic(() => import("./MapView").then((view) => view.MapMarker), { ssr: false });

const BADGE = "flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-white shadow-lg";

export const RiderBadge = ({ name, showName }: { name: string; showName?: boolean }) => (
  <span role="img" aria-label={name} title={name} className="relative block">
    <span className={`${BADGE} bg-blue-600`}><Bike className="h-5 w-5" /></span>
    {showName && <span className="absolute left-1/2 top-full mt-0.5 -translate-x-1/2 whitespace-nowrap rounded bg-white/90 px-1.5 text-[11px] font-bold text-gray-900 shadow">{name}</span>}
  </span>
);
export const HubBadge = ({ name }: { name: string }) => <span role="img" aria-label={name} title={name} className={`${BADGE} bg-gray-800`}><Warehouse className="h-4 w-4" /></span>;

export const DoorPin = ({ label }: { label: string }) => (
  <span role="img" aria-label={label} title={label} className="flex flex-col items-center">
    <span className={`${BADGE} bg-[#FC6B31]`}><House className="h-4 w-4" /></span>
    <span className="-mt-0.5 h-3 w-1 rounded-b-full bg-[#FC6B31]" />
  </span>
);
