"use client";

import { useEffect, useState } from "react";
import { Loader2, LocateFixed, MapPin, Trash2 } from "lucide-react";
import { DoorPin, MapMarker, StreetMap } from "@/components/map/StreetMap";
import { currentPosition, isInNigeria, locationOf, type Coordinates } from "@/lib/map-location";
import { zoneService } from "@/services/customer/zone.service";

interface DoorOnMapProps {
  hubId?: string;
  door: Coordinates | null;
  onChange: (door: Coordinates | null) => void;
}

const LINK = "inline-flex items-center gap-1.5 min-h-[44px] text-[13px] font-bold text-[#FC6B31] disabled:opacity-50";

/** Lets customers mark their door, because many streets and house numbers can't be found by address. */
export function DoorOnMap({ hubId, door, onChange }: DoorOnMapProps) {
  const [isOpen, setIsOpen] = useState(!!door);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState("");
  /** Counts the positions from the phone: each one starts the map anew there, wherever the customer had moved it. */
  const [located, setLocated] = useState(0);
  /** Unknown until the hub has been asked for, so the map starts in the right part of the country. */
  const [start, setStart] = useState<Coordinates | null | undefined>();

  useEffect(() => {
    if (!isOpen) return;
    let isCurrent = true;
    const load = hubId ? zoneService.getHubLocation(hubId) : Promise.resolve(null);
    load.catch(() => null).then((location) => { if (isCurrent) setStart(location && locationOf(location)); });
    return () => { isCurrent = false; };
  }, [isOpen, hubId]);

  const place = (spot: Coordinates) => {
    setError("");
    onChange(spot);
  };

  const locate = async () => {
    setIsLocating(true);
    try {
      const position = await currentPosition();
      if (isInNigeria(position)) {
        place(position);
        setLocated((count) => count + 1);
      } else setError("You seem to be outside Nigeria. Tap the map at your door instead.");
    } catch {
      setError("Your phone didn't share its position. Tap the map at your door instead.");
    } finally {
      setIsLocating(false);
    }
  };

  if (!isOpen) {
    return (
      <button type="button" onClick={() => setIsOpen(true)} className="w-full flex items-center gap-3 rounded-xl border border-dashed border-[#FC6B31]/50 bg-[#FC6B31]/5 px-4 py-3.5 text-left">
        <MapPin className="h-5 w-5 shrink-0 text-[#FC6B31]" />
        <span>
          <span className="block text-[14px] font-bold text-gray-900 dark:text-white">Mark your door on the map</span>
          <span className="block text-[12px] text-gray-500 dark:text-gray-400">Optional. Helps your rider find you faster.</span>
        </span>
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <p className="ml-1 text-[13px] font-bold text-gray-700 dark:text-gray-300">Your Door <span className="font-normal text-gray-400">(Optional)</span></p>
      <p className="ml-1 text-[12px] text-gray-500 dark:text-gray-400">{door ? "Drag the pin or tap the map to correct it." : "Zoom in and tap the map at your door."}</p>
      {start === undefined
        ? <div className="h-72 rounded-2xl bg-gray-100 dark:bg-zinc-800 animate-pulse" />
        : (
          <StreetMap key={located} label="Map to mark your door" points={door ? [door] : []} start={start ?? undefined} startZoom={start ? 13 : 10} onTap={place}>
            {door && <MapMarker place={door} onMove={place} isPin><DoorPin label="Your door" /></MapMarker>}
          </StreetMap>
        )}
      {error && <p role="alert" className="ml-1 text-[12px] font-medium text-red-600 dark:text-red-400">{error}</p>}
      <div className="ml-1 flex flex-wrap gap-x-6">
        <button type="button" onClick={locate} disabled={isLocating} className={LINK}>
          {isLocating ? <Loader2 className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />} I&apos;m at home now
        </button>
        {door && <button type="button" onClick={() => onChange(null)} className={`${LINK} text-gray-500 dark:text-gray-400`}><Trash2 className="h-4 w-4" /> Remove pin</button>}
      </div>
    </div>
  );
}
