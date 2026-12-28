"use client";

import { useId, useState } from "react";
import { Modal } from "@/components/Modal";
import { CodeField } from "@/components/rider/common/FormField";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useAction } from "@/hooks/useAction";
import { count, outstanding } from "@/lib/hub-labels";
import { hubService } from "@/services/hub/hub.service";
import { ExpectedVendor } from "@/types/hub";

interface ReceiveModalProps {
  hubId: string;
  dropId: string;
  vendor: ExpectedVendor;
  onClose: () => void;
  onReceived: (message: string) => void;
  /** The drop-off may have been saved although its answer got lost. */
  onFailed: () => void;
}

/** Staff enter only what can go out to customers. Nothing usable means the drop-off failed the check. */
export function ReceiveModal({ hubId, dropId, vendor, onClose, onReceived, onFailed }: ReceiveModalProps) {
  const notesId = useId();
  const [good, setGood] = useState("");
  const [notes, setNotes] = useState("");
  const { busy, error, setError, run } = useAction();

  const expected = outstanding(vendor);
  const received = Number(good);
  const isShort = good !== "" && received < expected;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (received > expected) return setError(`Only ${count(expected, "meal is", "meals are")} still expected. Please count again and put extra meals aside.`);
    const isSaved = await run("receive", () => hubService.logDropoff({
      hubId, dropMenuId: dropId, vendorId: vendor.vendorId, expectedUnits: expected, receivedUnits: received,
      qcStatus: received > 0 ? "PASS" : "FAIL", qcNotes: notes.trim() || undefined,
    }));
    if (!isSaved) return onFailed();
    onReceived(isShort
      ? `Saved. Operations know that ${count(expected - received, "meal")} from ${vendor.name} can't go out.`
      : `Everything from ${vendor.name} is received.`);
  };

  return (
    <Modal isOpen onClose={onClose} title={vendor.name}>
      <form onSubmit={submit} className="space-y-5">
        <ul className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50 text-sm text-gray-700 dark:text-gray-300 space-y-1">
          {vendor.meals.map((meal) => <li key={meal.name}><span className="font-semibold">{meal.quantity} ×</span> {meal.name}</li>)}
          {vendor.receivedUnits > 0 && <li className="pt-1 text-gray-500 dark:text-gray-400">{vendor.receivedUnits} already received, {expected} still to come</li>}
        </ul>
        <CodeField label="How many meals can go out to customers?" length={4} value={good} onChange={setGood} autoFocus required />
        <p className="text-sm text-gray-500 dark:text-gray-400">Check every meal and count only the good ones. Enter 0 if you can&apos;t accept any.</p>
        {isShort && (
          <div>
            <label htmlFor={notesId} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">What is missing or wrong?</label>
            <textarea id={notesId} rows={3} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} required placeholder="For example: 2 Jollof Rice missing, 1 soup spilled" className="block w-full p-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-[#FC6B31] bg-white dark:bg-gray-800 text-gray-900 dark:text-white" />
          </div>
        )}
        <Notice text={error} onClose={() => setError("")} />
        <PrimaryButton type="submit" className="w-full" isBusy={!!busy} disabled={good === ""}>{good !== "" && received === 0 ? "Accept none" : "Mark received"}</PrimaryButton>
      </form>
    </Modal>
  );
}
