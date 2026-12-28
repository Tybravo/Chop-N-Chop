"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Clock, MapPin } from "lucide-react";
import { DeliveryPicker } from "@/components/customer/delivery/DeliveryPicker";
import { WindowBar } from "@/components/customer/delivery/WindowBar";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { useDeliveryWindows } from "@/hooks/useDeliveryWindows";
import { canOrder, dayLabel, orderingNote, timeLabel, WINDOW_STATUS, type DeliveryWindow } from "@/lib/delivery-windows";
import { useOrderContext } from "@/store/useOrderContext";

/** Today's deliveries that still take orders, or else those of the next day that has any. */
function toShow(windows: DeliveryWindow[], selected: DeliveryWindow | null): DeliveryWindow[] {
  const open = windows.filter(canOrder); // Earliest first
  // The customer may have chosen a later day in the full list
  return open.filter((window) => window.drop.date === open[0].drop.date || window === selected);
}

/** The next deliveries to swipe through. Tapping one shows the meals of its drop. */
export function DropCarousel() {
  const name = useId();
  const row = useRef<HTMLUListElement>(null);
  const [isChoosing, setIsChoosing] = useState(false);
  const area = useOrderContext((state) => state.resolvedZone?.zoneName);
  const setDeliveryWindow = useOrderContext((state) => state.setDeliveryWindow);
  const { windows, selected } = useDeliveryWindows();
  const shown = toShow(windows, selected);
  const selectedId = selected?.id;

  // Only moves the row, never the page
  useEffect(() => {
    const cards = [...(row.current?.querySelectorAll<HTMLElement>("li") ?? [])];
    const card = cards.find((item) => item.querySelector("input:checked"));
    if (card) row.current!.scrollTo({ left: card.offsetLeft - cards[0].offsetLeft, behavior: "smooth" });
  }, [selectedId]);

  // Tells that drops are loading, or when customers can order again
  if (shown.length === 0) return <WindowBar />;

  const hasMore = windows.some((window) => canOrder(window) && !shown.includes(window));
  return (
    <section aria-labelledby={`${name}-title`} className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 id={`${name}-title`} className="text-[17px] font-extrabold tracking-tight text-gray-900 dark:text-white">Delivery</h2>
        <button type="button" onClick={() => setIsChoosing(true)} className="flex min-h-11 min-w-0 items-center gap-1.5 text-[13px] font-bold text-[#FC6B31]">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{area ?? "Choose your area"}</span>
        </button>
      </div>
      <ul ref={row} className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 py-1 no-scrollbar md:mx-0 md:flex-wrap md:px-0">
        {shown.map((window) => {
          const isSelected = window.id === selectedId;
          return (
            <li key={window.id} className="w-[72%] max-w-[270px] shrink-0 snap-start">
              <label className={`flex h-full flex-col gap-0.5 rounded-[20px] border-2 p-4 transition-colors cursor-pointer hover:border-[#FC6B31] has-focus-visible:ring-2 has-focus-visible:ring-[#FC6B31] ${
                isSelected ? "border-[#FC6B31] bg-orange-50 dark:bg-orange-500/10" : "border-gray-100 bg-white dark:border-zinc-800 dark:bg-zinc-900"
              }`}>
                <input type="radio" name={name} checked={isSelected} onChange={() => setDeliveryWindow(window.id)} className="sr-only" />
                <span className="flex min-h-6 items-center justify-between gap-2">
                  <span className="text-[13px] font-bold text-[#c9480f] dark:text-orange-400">{dayLabel(window.drop.date)}</span>
                  <StatusChip {...WINDOW_STATUS[window.status]} />
                </span>
                <span className="block text-[15px] font-extrabold text-gray-900 first-letter:uppercase dark:text-white">{timeLabel(window)}</span>
                <span className="mt-1 flex items-center gap-1.5 text-[12px] font-semibold text-gray-800 dark:text-gray-200">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-[#FC6B31]" aria-hidden="true" />
                  {orderingNote(window)}
                </span>
              </label>
            </li>
          );
        })}
        {hasMore && (
          <li className="flex shrink-0 snap-start">
            <button type="button" onClick={() => setIsChoosing(true)} className="min-h-11 rounded-[20px] border-2 border-dashed border-gray-200 px-5 text-[13px] font-bold text-[#FC6B31] hover:border-[#FC6B31] dark:border-zinc-700">More days</button>
          </li>
        )}
      </ul>
      {isChoosing && <DeliveryPicker onClose={() => setIsChoosing(false)} />}
    </section>
  );
}
