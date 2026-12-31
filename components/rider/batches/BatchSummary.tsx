import { Clock, MapPin, Package, Route, Wallet } from "lucide-react";
import { deliveryWindow, naira } from "@/lib/rider-labels";
import { RiderBatch } from "@/types/rider";

/** What a rider needs to know about a batch before taking it. */
export function BatchSummary({ batch }: { batch: RiderBatch }) {
  const facts = [
    { icon: Clock, label: "Deliver", value: deliveryWindow(batch) },
    { icon: Route, label: "Stops", value: String(batch.orders) },
    { icon: Package, label: "Packages", value: batch.packages === null ? "Being packed" : String(batch.packages) },
    { icon: Wallet, label: "Estimated earnings", value: naira(batch.estimatedEarnings) },
  ];
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <MapPin className="w-5 h-5 mt-0.5 text-[#FC6B31] shrink-0" />
        <div>
          <p className="font-semibold text-gray-900 dark:text-white">{batch.hub?.name ?? "Hub not set yet"}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">{batch.hub?.address}</p>
          {batch.zoneName && <p className="text-sm text-gray-500 dark:text-gray-400">Delivers in {batch.zoneName}</p>}
        </div>
      </div>
      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {facts.map(({ icon: Icon, label, value }) => (
          <div key={label}>
            <dt className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400"><Icon className="w-4 h-4" />{label}</dt>
            <dd className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
