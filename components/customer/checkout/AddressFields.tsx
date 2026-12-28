"use client";

import { useState } from "react";
import { AreaSelect } from "@/components/customer/delivery/AreaSelect";
import { DoorOnMap } from "@/components/customer/checkout/DoorOnMap";
import { useLoad } from "@/hooks/useLoad";
import type { Coordinates } from "@/lib/map-location";
import { addressService, MOST_ADDRESSES, type SavedAddress } from "@/services/customer/address.service";
import { toResolvedZone, zoneService } from "@/services/customer/zone.service";
import { useOrderContext } from "@/store/useOrderContext";

export interface DeliveryAddress {
  address: string;
  door: Coordinates | null;
  /** The name to save the address under, if the customer wants to keep it. */
  saveAs: string;
}

const FIELD = "w-full bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-700 rounded-xl px-4 py-3.5 text-[14px] text-gray-900 dark:text-white focus:outline-none focus:border-[#FC6B31] transition-colors";
const LABEL = "mb-1.5 ml-1 block text-[13px] font-bold text-gray-700 dark:text-gray-300";

/** Where the order goes: a saved address, or a new one that can be saved. */
export function AddressFields({ value, onChange }: { value: DeliveryAddress; onChange: (value: DeliveryAddress) => void }) {
  const { resolvedZone, setResolvedZone, setLocation } = useOrderContext();
  const { data: saved } = useLoad(addressService.list);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  /** Starts the map anew when a saved address moves the pin. */
  const [mapKey, setMapKey] = useState(0);

  const used = saved?.find((option) => option.address === value.address && option.zoneId === resolvedZone?.zoneId);
  const canSave = saved && !used && saved.length < MOST_ADDRESSES && value.address.trim();

  const use = async (option: SavedAddress) => {
    setError("");
    try {
      const zone = await zoneService.getZoneById(option.zoneId);
      setResolvedZone(toResolvedZone(zone));
      setLocation(zone.name);
      setIsSaving(false);
      onChange({ address: option.address, door: option.location, saveAs: "" });
      setMapKey((key) => key + 1);
    } catch {
      setError("We couldn't use this address. Please choose your area and enter it below.");
    }
  };

  return (
    <>
      {!!saved?.length && (
        <div role="group" aria-label="Saved addresses" className="flex flex-wrap gap-2">
          {saved.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={option === used}
              onClick={() => use(option)}
              className={`max-w-full rounded-2xl border px-4 py-2.5 text-left transition-colors ${option === used ? "border-[#FC6B31] bg-orange-50 dark:bg-orange-500/10" : "border-gray-200 hover:border-[#FC6B31] dark:border-zinc-700"}`}
            >
              <span className="block text-[13px] font-bold text-gray-900 dark:text-white">{option.label}</span>
              <span className="block truncate text-[12px] text-gray-500 dark:text-gray-400">{option.address}</span>
            </button>
          ))}
        </div>
      )}
      {error && <p role="alert" className="ml-1 text-[12px] font-medium text-red-600 dark:text-red-400">{error}</p>}
      <div>
        <label htmlFor="zone" className={LABEL}>Delivery Area <span className="text-red-500">*</span></label>
        <AreaSelect id="zone" zoneId={resolvedZone?.zoneId} onChange={(zone) => {
          setResolvedZone(toResolvedZone(zone));
          setLocation(zone.name);
          onChange({ ...value, door: null });
          setMapKey((key) => key + 1);
        }} />
      </div>
      <div>
        <label htmlFor="address" className={LABEL}>Address <span className="text-red-500">*</span></label>
        <input id="address" type="text" required maxLength={150} autoComplete="street-address" placeholder="Enter your delivery address"
          value={value.address} onChange={(e) => onChange({ ...value, address: e.target.value })} className={FIELD} />
      </div>
      <DoorOnMap key={mapKey} hubId={resolvedZone?.hubId} door={value.door} onChange={(door) => onChange({ ...value, door })} />
      {canSave && (
        <div className="space-y-2">
          <label className="ml-1 flex min-h-8 items-center gap-2 text-[13px] font-semibold text-gray-700 dark:text-gray-300">
            <input type="checkbox" checked={isSaving} onChange={(e) => { setIsSaving(e.target.checked); onChange({ ...value, saveAs: e.target.checked ? "Home" : "" }); }} className="h-4 w-4 accent-[#FC6B31]" />
            Save this address for next time
          </label>
          {isSaving && <input type="text" aria-label="Name of the address" maxLength={40} placeholder="For example Home or Office" value={value.saveAs} onChange={(e) => onChange({ ...value, saveAs: e.target.value })} className={FIELD} />}
        </div>
      )}
    </>
  );
}
