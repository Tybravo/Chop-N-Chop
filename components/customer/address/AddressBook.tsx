"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { MapPin, Pencil, Trash2 } from "lucide-react";
import { AddressForm } from "@/components/customer/address/AddressForm";
import { Modal } from "@/components/Modal";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useAction } from "@/hooks/useAction";
import { useLoad } from "@/hooks/useLoad";
import { customerSession } from "@/lib/api/customerApiClient";
import { addressService, MOST_ADDRESSES, type SavedAddress } from "@/services/customer/address.service";
import { zoneService } from "@/services/customer/zone.service";

const BUTTON = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-gray-500 hover:text-[#FC6B31] dark:text-gray-400";

/** The customer's addresses, to choose from at checkout. */
export function AddressBook() {
  const { data: addresses, error, reload } = useLoad(addressService.list);
  const { data: zones } = useLoad(zoneService.getAllZones);
  const [editing, setEditing] = useState<SavedAddress | "new" | null>(null);
  const [removing, setRemoving] = useState<SavedAddress | null>(null);
  const { busy, error: removeError, setError: setRemoveError, run } = useAction();

  if (!addresses) return <LoadState error={error} onRetry={reload} />;

  const remove = async ({ id }: SavedAddress) => {
    await run("remove", () => addressService.remove(id));
    setRemoving(null);
    await reload();
  };

  return (
    <div className="space-y-3">
      <Notice text={removeError} onClose={() => setRemoveError("")} />
      {addresses.length === 0 && <p className="text-[13px] text-gray-500 dark:text-gray-400">You have no saved addresses yet.</p>}
      <ul className="space-y-3">
        {addresses.map((saved) => (
          <li key={saved.id} className="flex items-center gap-3 rounded-[20px] border border-gray-100 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <MapPin className="h-5 w-5 shrink-0 text-[#FC6B31]" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <h3 className="text-[14px] font-bold text-gray-900 dark:text-white">{saved.label}</h3>
              <p className="break-words text-[13px] text-gray-500 dark:text-gray-400">
                {[saved.address, zones?.find((zone) => zone.id === saved.zoneId)?.name].filter(Boolean).join(", ")}
              </p>
            </div>
            <button type="button" onClick={() => setEditing(saved)} aria-label={`Change ${saved.label}`} className={BUTTON}><Pencil className="h-4 w-4" /></button>
            <button type="button" onClick={() => setRemoving(saved)} aria-label={`Delete ${saved.label}`} className={BUTTON}><Trash2 className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
      {addresses.length < MOST_ADDRESSES
        ? <PrimaryButton variant="outline" className="w-full" onClick={() => setEditing("new")}>Add an address</PrimaryButton>
        : <p className="text-[13px] text-gray-500 dark:text-gray-400">You can save up to {MOST_ADDRESSES} addresses.</p>}
      {!customerSession.exists() && <p className="text-[12px] text-gray-500 dark:text-gray-400">Without an account, your addresses are only kept on this device.</p>}

      {editing && createPortal(
        <Modal isOpen onClose={() => setEditing(null)} title={editing === "new" ? "New address" : "Change address"}>
          <AddressForm saved={editing === "new" ? undefined : editing} zones={zones ?? []} onSaved={() => { setEditing(null); void reload(); }} />
        </Modal>,
        document.body,
      )}
      {removing && createPortal(
        <Modal isOpen onClose={() => setRemoving(null)} title={`Delete ${removing.label}?`}>
          <p className="mb-5 text-[14px] text-gray-600 dark:text-gray-300">{removing.address}</p>
          <div className="flex gap-3">
            <PrimaryButton variant="outline" className="flex-1" onClick={() => setRemoving(null)}>Keep it</PrimaryButton>
            <PrimaryButton className="flex-1" isBusy={!!busy} onClick={() => remove(removing)}>Delete</PrimaryButton>
          </div>
        </Modal>,
        document.body,
      )}
    </div>
  );
}
