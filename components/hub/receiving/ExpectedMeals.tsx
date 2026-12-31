"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import { useCallback, useState } from "react";
import { ChefHat } from "lucide-react";
import { ReceiveModal } from "@/components/hub/receiving/ReceiveModal";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { EmptyState } from "@/components/rider/common/PageTitle";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { useLoad } from "@/hooks/useLoad";
import { count, outstanding, vendorState } from "@/lib/hub-labels";
import { dayAndTime } from "@/lib/rider-labels";
import { hubService } from "@/services/hub/hub.service";
import { HubDrop } from "@/types/hub";

export function ExpectedMeals({ hubId, drop }: { hubId: string; drop: HubDrop }) {
  const load = useCallback(() => hubService.getExpected(hubId, drop.id), [hubId, drop.id]);
  const { data, error, reload } = useLoad(load, LIVE_MS);
  const [receivingFrom, setReceivingFrom] = useState("");
  const [message, setMessage] = useState("");

  if (!data) return <LoadState error={error} onRetry={reload} />;

  // Taken from the latest data: a colleague may receive meals from the same vendor
  const receiving = data.vendors.find(({ vendorId }) => vendorId === receivingFrom);

  const finish = (text: string) => {
    setReceivingFrom("");
    setMessage(text);
    void reload();
  };

  return (
    <>
      <Notice text={error} />
      <Notice tone="success" text={message} onClose={() => setMessage("")} />
      <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
        {data.deadline && <p>Vendors have to be here by <span className="font-semibold text-gray-900 dark:text-white">{dayAndTime(data.deadline)}</span>.</p>}
        {drop.status === "OPEN" && drop.closeTime && <p>Customers can still order until {dayAndTime(drop.closeTime)}, so these numbers can go up.</p>}
      </div>

      {data.vendors.length === 0 ? (
        <EmptyState icon={ChefHat} title="No meals expected" text="Vendors show up here as soon as customers of this hub have paid for their meals." />
      ) : (
        <ul className="space-y-4">
          {data.vendors.map((vendor) => (
            <li key={vendor.vendorId} className="admin-card p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-gray-900 dark:text-white">{vendor.name}</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {vendor.lastCheck ? `${vendor.receivedUnits} of ${count(vendor.expectedUnits, "meal")} received` : `${count(vendor.expectedUnits, "meal")} expected`}
                    {vendor.lastDroppedOffAt && `, last drop-off ${dayAndTime(vendor.lastDroppedOffAt)}`}
                  </p>
                </div>
                <StatusChip {...vendorState(vendor)} />
              </div>
              <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                {vendor.meals.map((meal) => <li key={meal.name}><span className="font-semibold">{meal.quantity} ×</span> {meal.name}</li>)}
              </ul>
              {vendor.lastNotes && <p className="text-sm text-gray-600 dark:text-gray-300">Note: {vendor.lastNotes}</p>}
              {(outstanding(vendor) > 0 || !vendor.accepted) && (
                <PrimaryButton className="w-full" variant={vendor.lastCheck ? "outline" : "primary"} onClick={() => setReceivingFrom(vendor.vendorId)}>
                  {vendor.lastCheck ? "Receive another drop-off" : "Mark received"}
                </PrimaryButton>
              )}
            </li>
          ))}
        </ul>
      )}
      {receiving && (
        <ReceiveModal hubId={hubId} dropId={drop.id} vendor={receiving} onClose={() => setReceivingFrom("")} onReceived={finish} onFailed={reload} />
      )}
    </>
  );
}
