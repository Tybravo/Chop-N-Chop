"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import { useCallback, useState } from "react";
import { ReasonModal } from "@/components/admin/riders/ReasonModal";
import { BatchSummary } from "@/components/rider/batches/BatchSummary";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { SelectField, TextField } from "@/components/rider/common/FormField";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { useAction } from "@/hooks/useAction";
import { useLoad } from "@/hooks/useLoad";
import { APPLICATION_STATUS, BATCH_STATUS, batchNumber, FAILURE_REASONS, STOP_STATUS, Tone, VEHICLES } from "@/lib/rider-labels";
import { riderService } from "@/services/admin/rider.service";
import { lagosToday } from "@/lib/lagos-time";
import { BatchApplication, BatchDetails, BatchStatus, RiderProfile, StopStatus } from "@/types/rider";

// The labels written for riders wouldn't make sense to staff here
const STAFF_BATCH_LABELS: Partial<Record<BatchStatus, string>> = { PENDING_ASSIGNMENT: "Needs a rider", RIDER_ASSIGNED: "Rider on the way to the hub", RIDER_AT_HUB: "Rider at the hub" };
const STAFF_STOP_LABELS: Partial<Record<StopStatus, string>> = { ARRIVED: "Rider at the door" };
const CAN_BE_ASSIGNED: BatchStatus[] = ["PENDING_ASSIGNMENT", "RIDER_ASSIGNED", "RIDER_AT_HUB"];
const CAN_DELIVER: RiderProfile["status"][] = ["ONLINE", "OFFLINE", "ON_DELIVERY", "BUSY"];

const relabel = (known: { label: string; tone: Tone }, label?: string) => ({ ...known, label: label ?? known.label });

export function BatchesTab({ riders, onChanged }: { riders: RiderProfile[]; onChanged: () => Promise<void> }) {
  const [date, setDate] = useState(lagosToday);
  const loadBatches = useCallback(() => riderService.getBatches(date), [date]);
  const { data: batches, error: loadError, reload } = useLoad(loadBatches, LIVE_MS);
  const { busy, error, setError, run } = useAction();

  const change = async (name: string, action: () => Promise<void>) => {
    await run(name, action);
    await Promise.all([reload(), onChanged()]);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <TextField label="Delivery day" type="date" value={date} onChange={(value) => value && setDate(value)} required />
        <PrimaryButton variant="outline" isBusy={busy === "generate"} disabled={!!busy} onClick={() => change("generate", riderService.generateBatches)}>Group new orders into batches</PrimaryButton>
      </div>
      <Notice text={error || (batches ? loadError : "")} onClose={error ? () => setError("") : undefined} />
      {!batches && <LoadState error={loadError} onRetry={reload} />}
      {batches?.length === 0 && <p className="admin-card p-8 text-center text-sm text-gray-500 dark:text-gray-400">No batches on this day.</p>}
      <ul className="space-y-4">
        {batches?.map((details) => (
          <BatchCard key={details.batch.batchId} details={details} riders={riders} isBusy={!!busy} change={change} />
        ))}
      </ul>
    </div>
  );
}

interface BatchCardProps {
  details: BatchDetails;
  riders: RiderProfile[];
  isBusy: boolean;
  change: (name: string, action: () => Promise<void>) => Promise<void>;
}

function BatchCard({ details: { batch, riderId, riderName, stops }, riders, isBusy, change }: BatchCardProps) {
  return (
    <li className="admin-card p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold text-gray-900 dark:text-white">Batch {batchNumber(batch.batchId)}{riderName && <span className="font-normal text-gray-500 dark:text-gray-400">, {riderName}</span>}</h3>
        <StatusChip {...relabel(BATCH_STATUS[batch.status], STAFF_BATCH_LABELS[batch.status])} />
      </div>
      <BatchSummary batch={batch} />
      <ol className="divide-y divide-gray-100 dark:divide-gray-800 text-sm">
        {stops.map((stop) => (
          <li key={stop.orderId} className="py-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-gray-900 dark:text-white">{stop.sequence}. {stop.address}</p>
              <p className="text-gray-500 dark:text-gray-400">
                {[stop.reference, stop.customerName, stop.phone].filter(Boolean).join(", ")}
                {stop.failureReason && `. ${FAILURE_REASONS[stop.failureReason]}${stop.failureNotes ? `: ${stop.failureNotes}` : ""}`}
              </p>
            </div>
            <StatusChip {...relabel(STOP_STATUS[stop.status], STAFF_STOP_LABELS[stop.status])} />
          </li>
        ))}
      </ol>
      {batch.status === "PENDING_ASSIGNMENT" && <Applications batchId={batch.batchId} isBusy={isBusy} change={change} />}
      {CAN_BE_ASSIGNED.includes(batch.status) && (
        <AssignRider batchId={batch.batchId} riderId={riderId} riders={riders} isBusy={isBusy} change={change} />
      )}
    </li>
  );
}

function Applications({ batchId, isBusy, change }: { batchId: string } & Pick<BatchCardProps, "isBusy" | "change">) {
  const loadApplications = useCallback(() => riderService.getApplications(batchId), [batchId]);
  const { data: applications, error, reload } = useLoad(loadApplications, LIVE_MS);
  const [declining, setDeclining] = useState<BatchApplication | null>(null);

  const decide = async (id: string, action: () => Promise<void>) => {
    setDeclining(null);
    await change(id, action);
    await reload();
  };

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Riders who applied</h4>
      <Notice text={error} />
      {applications?.length === 0 && <p className="text-sm text-gray-500 dark:text-gray-400">Nobody yet.</p>}
      <ul className="space-y-2">
        {applications?.map((application) => (
          <li key={application.id} className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50 text-sm">
            <span className="text-gray-900 dark:text-white">
              {application.riderName}, {VEHICLES[application.vehicleType]}
              {application.distanceKm != null && `, ${application.distanceKm.toFixed(1)} km from the hub`}
            </span>
            {application.status === "PENDING" ? (
              <span className="flex gap-2">
                <PrimaryButton variant="outline" disabled={isBusy} onClick={() => setDeclining(application)}>Decline</PrimaryButton>
                <PrimaryButton disabled={isBusy} onClick={() => decide(application.id, () => riderService.approveApplication(application.id))}>Give batch</PrimaryButton>
              </span>
            ) : <StatusChip {...APPLICATION_STATUS[application.status]} />}
          </li>
        ))}
      </ul>
      {declining && (
        <ReasonModal
          title={`Decline ${declining.riderName}`}
          label="Reason, which the rider will see"
          action="Decline"
          onClose={() => setDeclining(null)}
          onSubmit={(reason) => decide(declining.id, () => riderService.declineApplication(declining.id, reason))}
        />
      )}
    </div>
  );
}

function AssignRider({ batchId, riderId, riders, isBusy, change }: { batchId: string; riderId: string | null } & Pick<BatchCardProps, "riders" | "isBusy" | "change">) {
  const [chosen, setChosen] = useState("");
  const others = riders.filter((rider) => CAN_DELIVER.includes(rider.status) && rider.id !== riderId);

  const assign = async () => {
    await change(`assign-${batchId}`, () => riderService.assignRider(batchId, chosen));
    setChosen("");
  };

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex-1 min-w-[220px]">
        <SelectField label={riderId ? "Give it to another rider" : "Choose a rider yourself"} value={chosen} onChange={setChosen}>
          <option value="">Choose...</option>
          {others.map((rider) => (
            <option key={rider.id} value={rider.id}>
              {rider.firstName} {rider.lastName} ({[rider.zoneName, rider.status.replace("_", " ").toLowerCase()].filter(Boolean).join(", ")})
            </option>
          ))}
        </SelectField>
      </div>
      <PrimaryButton disabled={isBusy || !chosen} onClick={assign}>Assign</PrimaryButton>
    </div>
  );
}
