"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { ReasonModal } from "@/components/admin/riders/ReasonModal";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { useAction } from "@/hooks/useAction";
import { RIDER_STATUS, VEHICLES } from "@/lib/rider-labels";
import { riderService } from "@/services/admin/rider.service";
import { RiderProfile, RiderStatus } from "@/types/rider";

const FILTERS: { label: string; statuses?: RiderStatus[] }[] = [
  { label: "All" },
  { label: "To review", statuses: ["PENDING_APPROVAL"] },
  { label: "Working", statuses: ["ONLINE", "ON_DELIVERY", "BUSY"] },
  { label: "Offline", statuses: ["OFFLINE"] },
  { label: "Not verified", statuses: ["UNVERIFIED"] },
  { label: "Suspended", statuses: ["SUSPENDED"] },
];

export function RidersTab({ riders, onChanged }: { riders: RiderProfile[]; onChanged: () => Promise<void> }) {
  const [filter, setFilter] = useState(FILTERS[0]);
  const [rejecting, setRejecting] = useState<RiderProfile | null>(null);
  const { busy, error, setError, run } = useAction();
  const matching = (statuses?: RiderStatus[]) => riders.filter((rider) => !statuses || statuses.includes(rider.status));
  const shown = matching(filter.statuses);

  const review = async (rider: RiderProfile, approve: boolean, feedback?: string) => {
    setRejecting(null);
    await run(rider.id, () => riderService.review(rider.id, approve, feedback));
    await onChanged();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((option) => (
          <button
            key={option.label}
            type="button"
            aria-pressed={option === filter}
            onClick={() => setFilter(option)}
            className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${option === filter ? "bg-[#FC6B31] border-[#FC6B31] text-white" : "border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-[#FC6B31]"}`}
          >
            {option.label} ({matching(option.statuses).length})
          </button>
        ))}
      </div>
      <Notice text={error} onClose={() => setError("")} />
      {shown.length === 0 && <p className="admin-card p-8 text-center text-sm text-gray-500 dark:text-gray-400">No riders here.</p>}
      <ul className="grid lg:grid-cols-2 gap-4">
        {shown.map((rider) => (
          <li key={rider.id} className="admin-card p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-gray-900 dark:text-white">{rider.firstName} {rider.lastName}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{rider.email}</p>
                <a href={`tel:${rider.phoneNumber}`} className="text-sm text-[#FC6B31]">{rider.phoneNumber}</a>
              </div>
              <StatusChip {...RIDER_STATUS[rider.status]} />
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <Fact label="Vehicle" value={[VEHICLES[rider.vehicleType], rider.vehiclePlateNumber].filter(Boolean).join(", ")} />
              <Fact label="Area" value={rider.zoneName} />
              <Fact label="Driver's licence" value={rider.driversLicense} />
              <Fact label="Address" value={rider.contactAddress} />
              <Fact label="Next of kin" value={[rider.nextOfKinName, rider.nextOfKinPhone].filter(Boolean).join(", ")} />
            </dl>
            <div className="flex flex-wrap gap-4 text-sm">
              <DocumentLink label="Identity document" url={rider.identityDocumentUrl} />
              <DocumentLink label="Proof of address" url={rider.addressProofUrl} />
            </div>
            {rider.status === "PENDING_APPROVAL" && (
              <div className="grid grid-cols-2 gap-3">
                <PrimaryButton variant="outline" disabled={!!busy} onClick={() => setRejecting(rider)}>Reject</PrimaryButton>
                <PrimaryButton disabled={!!busy} isBusy={busy === rider.id} onClick={() => review(rider, true)}>Approve</PrimaryButton>
              </div>
            )}
          </li>
        ))}
      </ul>
      {rejecting && (
        <ReasonModal
          title={`Reject ${rejecting.firstName} ${rejecting.lastName}`}
          label="What does the rider have to correct? They get this by email."
          action="Reject"
          onClose={() => setRejecting(null)}
          onSubmit={(feedback) => review(rejecting, false, feedback)}
        />
      )}
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-xs text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="text-gray-900 dark:text-white break-words">{value || "-"}</dd>
    </div>
  );
}

/** Riders send these addresses themselves, so only web links are opened. */
export function DocumentLink({ label, url }: { label: string; url: string | null }) {
  if (!url?.startsWith("https://")) return null;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-medium text-[#FC6B31] hover:text-[#e35014]">
      <FileText className="w-4 h-4" /> {label}
    </a>
  );
}
