"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import { useCallback, useState } from "react";
import { Trash2 } from "lucide-react";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useAction } from "@/hooks/useAction";
import { useLoad } from "@/hooks/useLoad";
import { mealName } from "@/lib/drop-times";
import { dayAndTime } from "@/lib/rider-labels";
import { dropWindowService } from "@/services/admin/dropWindow.service";
import { formatTime } from "@/lib/lagos-time";
import { DropMenuSummary } from "@/types/admin";

const FIELD = "w-full p-2.5 mt-1 bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FC6B31] dark:text-white dark:[color-scheme:dark]";
const NEW_TIME = { startTime: "", endTime: "", maxOrders: "" };

/** The times customers can choose from at checkout for one meal menu. */
export function DeliveryTimes({ menu }: { menu: DropMenuSummary }) {
  const load = useCallback(() => dropWindowService.getDeliveryTimes(menu.id), [menu.id]);
  const { data, error: loadError, reload } = useLoad(load, LIVE_MS);
  const { busy, error, setError, run } = useAction();
  const [added, setAdded] = useState(NEW_TIME);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const isSaved = await run("add", () => dropWindowService.addDeliveryTime(menu.id, { ...added, maxOrders: Number(added.maxOrders) }));
    if (isSaved) setAdded(NEW_TIME);
    await reload();
  };

  const remove = async (timeId: string) => {
    await run(timeId, () => dropWindowService.removeDeliveryTime(menu.id, timeId));
    await reload();
  };

  return (
    <section className="space-y-3 border-t border-gray-100 dark:border-gray-800 pt-4">
      <div>
        <h4 className="font-semibold text-gray-900 dark:text-white">{mealName(menu.category)} delivery times</h4>
        {menu.vendorDropoffDeadline && (
          <p className="text-xs text-gray-500 dark:text-gray-400">Vendors arrive at the hub until {dayAndTime(menu.vendorDropoffDeadline)}. Deliveries can start after that.</p>
        )}
      </div>
      <Notice text={loadError} />
      {data?.length === 0 && <p className="text-sm text-gray-500 dark:text-gray-400">None yet. Customers can order, but can&apos;t choose a time.</p>}
      <ul className="space-y-2">
        {data?.map((time) => (
          <li key={time.id} className="flex items-center justify-between gap-3 rounded-lg bg-gray-50 dark:bg-gray-800/50 pl-3 text-sm text-gray-900 dark:text-white">
            <span><span className="font-semibold">{formatTime(time.startTime)} - {formatTime(time.endTime)}</span> · {time.bookedOrders} of {time.maxOrders} orders</span>
            <button type="button" disabled={!!busy} onClick={() => remove(time.id)} aria-label={`Remove ${formatTime(time.startTime)}`} className="p-3 text-gray-500 hover:text-red-600 disabled:opacity-50">
              <Trash2 className="w-4 h-4" />
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="space-y-3">
        <div className="grid grid-cols-3 gap-2 text-xs text-gray-500 dark:text-gray-400">
          <label>From<input type="time" required value={added.startTime} onChange={(e) => setAdded({ ...added, startTime: e.target.value })} className={FIELD} /></label>
          <label>Until<input type="time" required value={added.endTime} onChange={(e) => setAdded({ ...added, endTime: e.target.value })} className={FIELD} /></label>
          <label>Most orders<input type="number" min={1} required value={added.maxOrders} onChange={(e) => setAdded({ ...added, maxOrders: e.target.value })} className={FIELD} /></label>
        </div>
        <Notice text={error} onClose={() => setError("")} />
        <PrimaryButton type="submit" variant="outline" className="w-full" isBusy={busy === "add"} disabled={!!busy}>Add delivery time</PrimaryButton>
      </form>
    </section>
  );
}
