"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle, TriangleAlert } from "lucide-react";
import { BatchSummary } from "@/components/rider/batches/BatchSummary";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { EmptyState, PageTitle } from "@/components/rider/common/PageTitle";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { CollectPackages, GoToHub } from "@/components/rider/deliveries/HubPickup";
import { PositionSharing } from "@/components/rider/deliveries/PositionSharing";
import { StopCard } from "@/components/rider/deliveries/StopCard";
import { ReportModal } from "@/components/rider/support/ReportModal";
import { useRiderAuth } from "@/context/RiderAuthContext";
import { useAction } from "@/hooks/useAction";
import { useLoad } from "@/hooks/useLoad";
import { BATCH_STATUS, batchNumber } from "@/lib/rider-labels";
import { deliveryService } from "@/services/rider/delivery.service";

export default function RiderBatchPage() {
  const { batchId } = useParams<{ batchId: string }>();
  const { refresh } = useRiderAuth();
  const { data, error: loadError, reload } = useLoad(deliveryService.getMyBatches, LIVE_MS);
  const { busy, error, setError, run } = useAction();
  const [openStop, setOpenStop] = useState("");
  const [isReporting, setIsReporting] = useState(false);
  const [isReported, setIsReported] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  // After a failure too: the action may have been saved although the answer got lost
  const act = async (name: string, action: () => Promise<void>) => {
    const isDone = await run(name, action);
    if (isDone) setOpenStop("");
    if (isDone && (name === "deliver" || name === "fail")) setIsFinished(true); // Only shown once the batch is gone
    await Promise.all([reload(), refresh()]);
    return isDone;
  };

  if (!data) return <LoadState error={loadError} onRetry={reload} />;

  const details = data.find(({ batch }) => batch.batchId === batchId);
  if (!details) {
    return (
      <EmptyState icon={CheckCircle} title={isFinished ? "Batch finished" : "This batch is no longer open"} text={isFinished ? "Your earnings have been added. Take any undelivered packages back to the hub." : "You've finished it, or operations gave it to another rider."}>
        <div className="flex justify-center gap-6 text-sm font-medium text-[#FC6B31]">
          <Link href="/rider/earnings">See earnings</Link>
          <Link href="/rider/home">Go to Home</Link>
        </div>
      </EmptyState>
    );
  }

  const { batch, stops } = details;
  const current = stops.find((stop) => stop.orderId === openStop && !stop.finishedAt)
    ?? stops.find((stop) => stop.status === "ARRIVED")
    ?? stops.find((stop) => !stop.finishedAt);

  return (
    <div className="space-y-6">
      <Link href="/rider/deliveries" className="inline-flex items-center gap-1.5 text-gray-500 hover:text-[#FC6B31] dark:text-gray-400 text-sm font-medium">
        <ArrowLeft className="w-5 h-5" /> Your deliveries
      </Link>
      <PageTitle title={`Batch ${batchNumber(batch.batchId)}`}><StatusChip {...BATCH_STATUS[batch.status]} /></PageTitle>
      <Notice text={error || loadError} onClose={error ? () => setError("") : undefined} />
      {isReported && <Notice tone="success" text="Operations have your report." onClose={() => setIsReported(false)} />}

      {batch.status === "RIDER_ASSIGNED" && <GoToHub batch={batch} busy={busy} act={act} />}
      {batch.status === "RIDER_AT_HUB" && <CollectPackages batch={batch} busy={busy} act={act} />}
      {batch.status === "OUT_FOR_DELIVERY" ? (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Stops <span className="text-sm font-normal text-gray-500 dark:text-gray-400">{stops.filter((stop) => stop.finishedAt).length} of {stops.length} finished</span>
          </h2>
          <PositionSharing orderId={current?.orderId} />
          <ol className="space-y-4">
            {stops.map((stop) => (
              <StopCard key={stop.orderId} stop={stop} batch={batch} isOpen={stop === current} onOpen={() => setOpenStop(stop.orderId)} busy={busy} act={act} />
            ))}
          </ol>
        </section>
      ) : (
        <section className="admin-card p-6"><BatchSummary batch={batch} /></section>
      )}

      <button type="button" onClick={() => { setIsReported(false); setIsReporting(true); }} className="w-full flex items-center justify-center gap-2 py-3 text-sm font-medium text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors">
        <TriangleAlert className="w-4 h-4" /> Report a problem
      </button>
      {isReporting && (
        <ReportModal batchId={batch.batchId} onClose={() => setIsReporting(false)} onReported={() => { setIsReporting(false); setIsReported(true); }} />
      )}
    </div>
  );
}
