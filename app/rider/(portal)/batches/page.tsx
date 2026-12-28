"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import { useState } from "react";
import { Package } from "lucide-react";
import { BatchSummary } from "@/components/rider/batches/BatchSummary";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { EmptyState, PageTitle } from "@/components/rider/common/PageTitle";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { NextStep } from "@/components/rider/home/NextStep";
import { useRiderAuth } from "@/context/RiderAuthContext";
import { useAction } from "@/hooks/useAction";
import { useLoad } from "@/hooks/useLoad";
import { APPLICATION_STATUS, batchNumber, dayAndTime } from "@/lib/rider-labels";
import { batchService } from "@/services/rider/batch.service";

const loadBatches = async () => {
  const [available, applications] = await Promise.all([batchService.getAvailable(), batchService.getApplications()]);
  return { available, applications };
};

/** Undefined when the rider doesn't share it or it takes too long. */
const currentPosition = () => new Promise<GeolocationCoordinates | undefined>((resolve) => {
  if (!navigator.geolocation) return resolve(undefined);
  navigator.geolocation.getCurrentPosition(({ coords }) => resolve(coords), () => resolve(undefined), { timeout: 8000, maximumAge: 60000 });
});

export default function RiderBatchesPage() {
  const { rider } = useRiderAuth();
  const { data, error: loadError, reload } = useLoad(loadBatches, LIVE_MS);
  const { busy, error, setError, run } = useAction();
  const [sharesPosition, setSharesPosition] = useState(false);

  const change = async (id: string, action: () => Promise<void>) => {
    await run(id, action);
    await reload();
  };
  const apply = (batchId: string) => change(batchId, async () => batchService.apply(batchId, sharesPosition ? await currentPosition() : undefined));

  if (!data) return <LoadState error={loadError} onRetry={reload} />;

  if (!rider) return null;
  const canTakeBatches = !!rider.zoneId && (rider.status === "ONLINE" || rider.status === "ON_DELIVERY");

  return (
    <div className="space-y-6">
      <PageTitle title="Open batches" />
      <Notice text={error || loadError} onClose={error ? () => setError("") : undefined} />

      {!canTakeBatches ? <NextStep rider={rider} /> : data.available.length === 0 ? (
        <EmptyState icon={Package} title={`No open batches in ${rider.zoneName ?? "your area"}`} text="New batches appear here once orders for a delivery time are complete." />
      ) : (
        <>
          <label className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-400">
            <input type="checkbox" checked={sharesPosition} onChange={(e) => setSharesPosition(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#FC6B31]" />
            Share where I am now when I apply. Operations then see how far you are from the hub.
          </label>
          <ul className="space-y-4">
            {data.available.map((batch) => {
              const application = data.applications.find(({ batchId, status }) => batchId === batch.batchId && status === "PENDING");
              return (
                <li key={batch.batchId} className="admin-card p-6 space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-semibold text-gray-900 dark:text-white">Batch {batchNumber(batch.batchId)}</h2>
                    {batch.applicationStatus && <StatusChip {...APPLICATION_STATUS[batch.applicationStatus]} />}
                  </div>
                  <BatchSummary batch={batch} />
                  {application ? (
                    <PrimaryButton variant="outline" className="w-full" isBusy={busy === application.id} onClick={() => change(application.id, () => batchService.withdraw(application.id))}>
                      Withdraw application
                    </PrimaryButton>
                  ) : batch.applicationStatus !== "DECLINED" && (
                    <PrimaryButton className="w-full" isBusy={busy === batch.batchId} onClick={() => apply(batch.batchId)}>Apply for this batch</PrimaryButton>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}

      {data.applications.length > 0 && (
        <section className="admin-card overflow-hidden">
          <h2 className="p-6 pb-4 text-lg font-semibold text-gray-900 dark:text-white">Your applications</h2>
          <ul className="divide-y divide-gray-100 dark:divide-gray-800">
            {data.applications.map((application) => (
              <li key={application.id} className="px-6 py-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Batch {batchNumber(application.batchId)}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{dayAndTime(application.appliedAt)}</p>
                  {application.decisionReason && <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{application.decisionReason}</p>}
                </div>
                <StatusChip {...APPLICATION_STATUS[application.status]} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
