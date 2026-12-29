"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import { useCallback } from "react";
import { Bike, CheckCircle, Clock, Package } from "lucide-react";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { EmptyState } from "@/components/rider/common/PageTitle";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { useLoad } from "@/hooks/useLoad";
import { batchState, count, hasLeft, isRiderHere } from "@/lib/hub-labels";
import { batchNumber, deliveryWindow } from "@/lib/rider-labels";
import { hubService } from "@/services/hub/hub.service";
import { HubBatch } from "@/types/hub";

function BatchCard({ batch }: { batch: HubBatch }) {
  const { manifest } = batch;
  const facts = [
    { icon: Clock, label: "Deliver", value: deliveryWindow(batch) },
    { icon: Bike, label: "Rider", value: batch.riderName ?? "Nobody yet" },
    { icon: Package, label: "Packages", value: manifest.everythingPacked ? String(manifest.packages) : `${manifest.packages} so far` },
  ];
  return (
    <li className="admin-card p-6 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white">Batch {batchNumber(manifest.batchId)}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">{batch.zoneName}</p>
        </div>
        <StatusChip {...batchState(batch)} />
      </div>
      <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {facts.map(({ icon: Icon, label, value }) => (
          <div key={label}>
            <dt className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400"><Icon className="w-4 h-4" />{label}</dt>
            <dd className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">{value}</dd>
          </div>
        ))}
      </dl>
      <ul className="divide-y divide-gray-100 dark:divide-gray-800 border-t border-gray-100 dark:border-gray-800">
        {manifest.orders.map((order) => (
          <li key={order.orderId} className="py-3 flex items-center justify-between gap-3 text-sm">
            <span className="font-semibold text-gray-900 dark:text-white">{order.reference}</span>
            {order.packed
              ? <span className="flex items-center gap-1.5 text-green-700 dark:text-green-400"><CheckCircle className="w-4 h-4" /> {count(order.packages, "package")}</span>
              : <span className="flex items-center gap-1.5 text-yellow-700 dark:text-yellow-400"><Clock className="w-4 h-4" /> Not packed yet</span>}
          </li>
        ))}
      </ul>
    </li>
  );
}

export function BatchList({ hubId, dropId }: { hubId: string; dropId: string }) {
  const load = useCallback(() => hubService.getBatches(hubId, dropId), [hubId, dropId]);
  const { data, error, reload } = useLoad(load, LIVE_MS);

  if (!data) return <LoadState error={error} onRetry={reload} />;

  // Batches whose rider is already here come first
  const batches = [...data].sort((a, b) => Number(isRiderHere(b)) - Number(isRiderHere(a)));
  const sections = [
    { title: "Ready for a rider", batches: batches.filter((batch) => !hasLeft(batch) && batch.manifest.everythingPacked) },
    { title: "Being packed", batches: batches.filter((batch) => !hasLeft(batch) && !batch.manifest.everythingPacked) },
    { title: "Left the hub", batches: batches.filter(hasLeft) },
  ].filter(({ batches }) => batches.length > 0);

  return (
    <>
      <Notice text={error} />
      {sections.length === 0 && <EmptyState icon={Bike} title="No batches yet" text="Orders are put into batches a minute after ordering has closed." />}
      {sections.map(({ title, batches }) => (
        <section key={title} className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{title} ({batches.length})</h2>
          <ul className="space-y-4">{batches.map((batch) => <BatchCard key={batch.manifest.batchId} batch={batch} />)}</ul>
        </section>
      ))}
    </>
  );
}
