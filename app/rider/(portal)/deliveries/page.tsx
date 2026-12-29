"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import Link from "next/link";
import { ArrowRight, Bike } from "lucide-react";
import { BatchSummary } from "@/components/rider/batches/BatchSummary";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { EmptyState, PageTitle } from "@/components/rider/common/PageTitle";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { useLoad } from "@/hooks/useLoad";
import { BATCH_STATUS, batchNumber } from "@/lib/rider-labels";
import { deliveryService } from "@/services/rider/delivery.service";

export default function RiderDeliveriesPage() {
  const { data, error, reload } = useLoad(deliveryService.getMyBatches, LIVE_MS);
  if (!data) return <LoadState error={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageTitle title="Your deliveries" />
      <Notice text={error} />
      {data.length === 0 && (
        <EmptyState icon={Bike} title="Nothing to deliver" text="Batches you've been given show up here until you've finished them.">
          <Link href="/rider/batches" className="inline-block text-sm font-medium text-[#FC6B31] hover:text-[#e35014]">See open batches</Link>
        </EmptyState>
      )}
      <ul className="space-y-4">
        {data.map(({ batch, stops }) => (
          <li key={batch.batchId}>
            <Link href={`/rider/deliveries/${batch.batchId}`} className="admin-card p-6 space-y-5 block">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-semibold text-gray-900 dark:text-white">Batch {batchNumber(batch.batchId)}</h2>
                <StatusChip {...BATCH_STATUS[batch.status]} />
              </div>
              <BatchSummary batch={batch} />
              <p className="flex items-center justify-between text-sm font-medium text-[#FC6B31]">
                {stops.filter((stop) => stop.finishedAt).length} of {stops.length} stops finished <ArrowRight className="w-4 h-4" />
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
