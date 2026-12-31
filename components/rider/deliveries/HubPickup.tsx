"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import { useCallback, useState } from "react";
import { CheckCircle, Clock, Navigation } from "lucide-react";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { CodeField } from "@/components/rider/common/FormField";
import { useLoad } from "@/hooks/useLoad";
import { directionsTo, hubDestination } from "@/lib/rider-labels";
import { deliveryService } from "@/services/rider/delivery.service";
import { RiderBatch } from "@/types/rider";

interface HubPickupProps {
  batch: RiderBatch;
  busy: string;
  act: (name: string, action: () => Promise<void>) => Promise<boolean>;
}

export function GoToHub({ batch, busy, act }: HubPickupProps) {
  return (
    <section className="admin-card p-6 space-y-4">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">1. Go to the hub</h2>
      <p className="text-sm text-gray-500 dark:text-gray-400">Collect the packages before the delivery time starts.</p>
      <div className="grid sm:grid-cols-2 gap-3">
        {batch.hub && (
          <a href={directionsTo(hubDestination(batch.hub))} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 py-3 px-4 border border-gray-300 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:border-[#FC6B31] transition-colors">
            <Navigation className="w-4 h-4" /> Directions
          </a>
        )}
        <PrimaryButton isBusy={busy === "hub"} onClick={() => act("hub", () => deliveryService.arriveAtHub(batch.batchId))}>I&apos;m at the hub</PrimaryButton>
      </div>
    </section>
  );
}

export function CollectPackages({ batch, busy, act }: HubPickupProps) {
  const [count, setCount] = useState("");
  const loadManifest = useCallback(() => deliveryService.getManifest(batch.batchId), [batch.batchId]);
  const { data: manifest, error, reload } = useLoad(loadManifest, LIVE_MS);

  const start = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!(await act("pickup", () => deliveryService.confirmPickup(batch.batchId, Number(count))))) await reload();
  };

  return (
    <section className="admin-card p-6 space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">2. Collect the packages</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Check every order against this list and count the packages yourself.</p>
      </div>
      <Notice text={error} />
      {manifest && (
        <>
          <ul className="divide-y divide-gray-100 dark:divide-gray-800">
            {manifest.orders.map((order) => (
              <li key={order.orderId} className="py-3 flex items-center justify-between gap-3 text-sm">
                <span className="text-gray-900 dark:text-white"><span className="text-gray-500 dark:text-gray-400">Stop {order.stop}</span> <span className="font-semibold">{order.reference}</span></span>
                {order.packed
                  ? <span className="flex items-center gap-1.5 text-green-700 dark:text-green-400"><CheckCircle className="w-4 h-4" /> Packed</span>
                  : <span className="flex items-center gap-1.5 text-yellow-700 dark:text-yellow-400"><Clock className="w-4 h-4" /> Being packed</span>}
              </li>
            ))}
          </ul>
          {!manifest.everythingPacked && (
            <p className="text-sm text-gray-600 dark:text-gray-300">The hub is still packing. You can start as soon as every order is packed. If it takes too long, report a problem below.</p>
          )}
          <form onSubmit={start} className="space-y-4">
            <CodeField label="How many packages do you have?" length={3} value={count} onChange={setCount} disabled={!manifest.everythingPacked} required />
            <PrimaryButton type="submit" className="w-full" disabled={!manifest.everythingPacked || !Number(count)} isBusy={busy === "pickup"}>Start deliveries</PrimaryButton>
          </form>
        </>
      )}
    </section>
  );
}
