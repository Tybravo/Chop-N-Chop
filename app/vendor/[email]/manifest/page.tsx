"use client";

import { useCallback, useState } from "react";
import { ChefHat } from "lucide-react";
import { TextField } from "@/components/rider/common/FormField";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { EmptyState, PageTitle } from "@/components/rider/common/PageTitle";
import { useLoad } from "@/hooks/useLoad";
import { LIVE_MS } from "@/hooks/useRefresh";
import { shortDay } from "@/lib/drop-times";
import { naira } from "@/lib/order-labels";
import { lagosToday } from "@/lib/lagos-time";
import { vendorDropService } from "@/services/vendor/drop.service";
import { vendorService } from "@/services/vendor/vendor.service";

/** The meals sold for one delivery day, added up over all orders. */
export default function WhatToCookPage() {
  const [chosen, setChosen] = useState("");
  const { data: drops, error: dropsError } = useLoad(vendorDropService.getDrops);
  // Opens on the next delivery day with sales, because most orders are for tomorrow
  const day = chosen || drops?.find((drop) => drop.meals.some((meal) => meal.soldQty > 0))?.deliveryDate || lagosToday();
  const ready = !!(chosen || drops || dropsError);
  const load = useCallback(async () => (ready ? vendorService.getManifest(day) : null), [day, ready]);
  const { data: list, error, reload } = useLoad(load, LIVE_MS);

  return (
    <div className="space-y-5">
      <PageTitle title="What to cook">
        <TextField label="Delivery day" type="date" value={day} onChange={(value) => value && setChosen(value)} required />
      </PageTitle>
      {!list ? <LoadState error={error} onRetry={reload} /> : (
        <>
          <Notice text={error && "Couldn't get the latest changes. We'll keep trying."} />
          {list.items.length === 0
            ? <EmptyState icon={ChefHat} title={`Nothing sold for ${shortDay(day)}`} text="Meals appear here as soon as customers have paid for them." />
            : (
              <section aria-label="Meals to cook" className="admin-card overflow-hidden">
                <p className="p-5 border-b border-gray-100 dark:border-gray-800 text-lg font-bold text-gray-900 dark:text-white">{list.totalDishesToPrepare} portions for {shortDay(day)}</p>
                <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                  {list.items.map((item) => (
                    <li key={item.itemId} className="px-5 py-4 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">{item.itemName}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{naira(item.unitPrice)} each, {naira(item.expectedRevenue)} together</p>
                      </div>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{item.totalQuantityNeeded}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          <p className="text-sm text-gray-500 dark:text-gray-400">The numbers can still go up until a drop&apos;s orders close.</p>
        </>
      )}
    </div>
  );
}
