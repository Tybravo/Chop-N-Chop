"use client";

import { useState } from "react";
import { Clock } from "lucide-react";
import { DeliveryPicker } from "@/components/customer/delivery/DeliveryPicker";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { useDeliveryWindows } from "@/hooks/useDeliveryWindows";
import { nextOpening, orderingNote, WINDOW_STATUS, windowLabel } from "@/lib/delivery-windows";
import type { Orderable } from "@/store/useCartStore";
import { useOrderContext } from "@/store/useOrderContext";

/** The delivery window the page is about, with the time to order by. Tapping it lets the customer choose another one. */
export function WindowBar({ within }: { within?: Orderable }) {
  const [isChoosing, setIsChoosing] = useState(false);
  const area = useOrderContext((state) => state.resolvedZone?.zoneName);
  const { windows, selected, error, isLoading } = useDeliveryWindows(within);

  if (isLoading) return <div className="h-[68px] rounded-[20px] bg-gray-100 dark:bg-zinc-900 animate-pulse" />;

  const title = selected ? windowLabel(selected)
    : error ? "Couldn't load delivery times"
    : within ? "This drop takes no more orders"
    : "No drop takes orders right now";
  const note = selected ? orderingNote(selected) : nextOpening(windows);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsChoosing(true)}
        className="flex w-full items-center gap-3 rounded-[20px] border border-orange-100 bg-orange-50/60 px-4 py-3 text-left hover:border-[#FC6B31] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FC6B31] dark:border-zinc-800 dark:bg-zinc-900"
      >
        <Clock className="h-5 w-5 shrink-0 text-[#FC6B31]" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[14px] font-extrabold text-gray-900 dark:text-white">{title}</span>
            {selected && selected.status !== "available" && <StatusChip {...WINDOW_STATUS[selected.status]} />}
          </span>
          {note && <span className="block text-[12px] font-semibold text-gray-800 dark:text-gray-200">{note}</span>}
          <span className="block text-[12px] text-gray-600 dark:text-gray-400">{area ?? "Choose your area"}</span>
        </span>
        <span className="shrink-0 text-[13px] font-bold text-[#FC6B31]">Change</span>
      </button>
      {isChoosing && <DeliveryPicker within={within} onClose={() => setIsChoosing(false)} />}
    </>
  );
}
