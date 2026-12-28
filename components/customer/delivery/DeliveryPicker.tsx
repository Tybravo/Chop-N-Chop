"use client";

import { createPortal } from "react-dom";
import { Modal } from "@/components/Modal";
import { AreaSelect } from "@/components/customer/delivery/AreaSelect";
import { WindowOptions } from "@/components/customer/delivery/WindowOptions";
import { LoadState } from "@/components/rider/common/LoadState";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useDeliveryWindows } from "@/hooks/useDeliveryWindows";
import { toResolvedZone } from "@/services/customer/zone.service";
import type { Orderable } from "@/store/useCartStore";
import { useOrderContext } from "@/store/useOrderContext";

/** Where and when the customer wants their order. */
export function DeliveryPicker({ within, onClose }: { within?: Orderable; onClose: () => void }) {
  const { resolvedZone, setResolvedZone, setLocation, setDeliveryWindow } = useOrderContext();
  const { windows, selected, error, isLoading, reload } = useDeliveryWindows(within);

  // Outside the page, because a blurred header would otherwise hold the window inside itself
  return createPortal(
    <Modal isOpen onClose={onClose} title="Where and when?">
      <div className="space-y-5">
        <div>
          <label htmlFor="picker-area" className="mb-1.5 block text-[13px] font-bold text-gray-700 dark:text-gray-300">Delivery area</label>
          <AreaSelect
            id="picker-area"
            zoneId={resolvedZone?.zoneId}
            onChange={(zone) => { setResolvedZone(toResolvedZone(zone)); setLocation(zone.name); }}
          />
        </div>
        <fieldset>
          <legend className="mb-1.5 text-[13px] font-bold text-gray-700 dark:text-gray-300">Delivery time</legend>
          {within && <p className="mb-2 text-[12px] text-gray-500 dark:text-gray-400">The meals in your cart are cooked for this drop, so they can only come at these times.</p>}
          {error || isLoading
            ? <LoadState error={error} onRetry={reload} />
            : windows.length === 0
              ? <p className="rounded-2xl bg-gray-50 p-4 text-[13px] text-gray-500 dark:bg-zinc-800 dark:text-gray-400">There are no deliveries planned yet. Please check back soon.</p>
              : <WindowOptions windows={windows} selectedId={selected?.id} onSelect={(window) => setDeliveryWindow(window.id)} />}
        </fieldset>
        <PrimaryButton className="w-full" onClick={onClose}>Done</PrimaryButton>
      </div>
    </Modal>,
    document.body,
  );
}
