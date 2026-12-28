"use client";

import { useState } from "react";
import { DoorOnMap } from "@/components/customer/checkout/DoorOnMap";
import { AreaSelect } from "@/components/customer/delivery/AreaSelect";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useAction } from "@/hooks/useAction";
import { addressService, type SavedAddress } from "@/services/customer/address.service";
import type { Zone } from "@/services/customer/zone.service";

const FIELD = "mt-1.5 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-[14px] text-gray-900 outline-none focus:border-[#FC6B31] dark:border-zinc-700 dark:bg-zinc-800/50 dark:text-white";
const LABEL = "block text-[13px] font-bold text-gray-700 dark:text-gray-300";

interface AddressFormProps {
  /** Missing for a new address. */
  saved?: SavedAddress;
  zones: Zone[];
  onSaved: () => void;
}

export function AddressForm({ saved, zones, onSaved }: AddressFormProps) {
  const [label, setLabel] = useState(saved?.label ?? "");
  const [address, setAddress] = useState(saved?.address ?? "");
  const [zoneId, setZoneId] = useState(saved?.zoneId ?? "");
  const [location, setLocation] = useState(saved?.location ?? null);
  const { busy, error, setError, run } = useAction();

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!zoneId) return setError("Please choose your area.");
    const details = { label: label.trim(), address: address.trim(), zoneId, location };
    if (await run("save", () => (saved ? addressService.change(saved.id, details) : addressService.add(details)))) onSaved();
  };

  return (
    <form onSubmit={save} className="space-y-4">
      <label className={LABEL}>Name
        <input type="text" required maxLength={40} placeholder="For example Home or Office" value={label} onChange={(e) => setLabel(e.target.value)} className={FIELD} />
      </label>
      <div>
        <label htmlFor="saved-area" className={`${LABEL} mb-1.5`}>Area</label>
        {/* A door in the old area would be wrong in the new one */}
        <AreaSelect id="saved-area" zoneId={zoneId} onChange={(zone) => { setZoneId(zone.id); setLocation(null); }} />
      </div>
      <label className={LABEL}>Address
        <input type="text" required maxLength={150} autoComplete="street-address" value={address} onChange={(e) => setAddress(e.target.value)} className={FIELD} />
      </label>
      <DoorOnMap key={zoneId} hubId={zones.find((zone) => zone.id === zoneId)?.hubId} door={location} onChange={setLocation} />
      <Notice text={error} onClose={() => setError("")} />
      <PrimaryButton type="submit" className="w-full" isBusy={!!busy}>Save address</PrimaryButton>
    </form>
  );
}
