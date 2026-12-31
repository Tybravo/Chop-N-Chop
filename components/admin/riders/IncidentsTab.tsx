"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import { useState } from "react";
import { ReasonModal } from "@/components/admin/riders/ReasonModal";
import { DocumentLink } from "@/components/admin/riders/RidersTab";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { useAction } from "@/hooks/useAction";
import { useLoad } from "@/hooks/useLoad";
import { batchNumber, dayAndTime, FAILURE_REASONS, INCIDENT_TYPES } from "@/lib/rider-labels";
import { riderService } from "@/services/admin/rider.service";
import { Incident, IncidentStatus } from "@/types/rider";

const typeLabel = (type: string) => ({ ...FAILURE_REASONS, ...INCIDENT_TYPES } as Record<string, string>)[type] ?? type;
const loadOpen = () => riderService.getIncidents();

export function IncidentsTab() {
  const { data: incidents, error: loadError, reload } = useLoad(loadOpen, LIVE_MS);
  const { busy, error, setError, run } = useAction();
  const [closing, setClosing] = useState<{ incident: Incident; status: IncidentStatus } | null>(null);

  const handle = async (incident: Incident, status: IncidentStatus, note?: string) => {
    setClosing(null);
    await run(incident.id, () => riderService.handleIncident(incident.id, status, note));
    await reload();
  };

  if (!incidents) return <LoadState error={loadError} onRetry={reload} />;

  return (
    <div className="space-y-4">
      <Notice text={error || loadError} onClose={error ? () => setError("") : undefined} />
      {incidents.length === 0 && <p className="admin-card p-8 text-center text-sm text-gray-500 dark:text-gray-400">No open problems.</p>}
      <ul className="space-y-4">
        {incidents.map((incident) => (
          <li key={incident.id} className="admin-card p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">{typeLabel(incident.type)}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {[dayAndTime(incident.occurredAt), incident.batchId && `Batch ${batchNumber(incident.batchId)}`, incident.orderReference && `Order ${incident.orderReference}`].filter(Boolean).join(", ")}
                </p>
              </div>
              <StatusChip label={incident.status === "OPEN" ? "New" : "Being handled"} tone={incident.status === "OPEN" ? "red" : "yellow"} />
            </div>
            {incident.notes && <p className="text-sm text-gray-700 dark:text-gray-300">{incident.notes}</p>}
            {incident.deliveryAddress && <p className="text-sm text-gray-500 dark:text-gray-400">{incident.deliveryAddress}</p>}
            <div className="flex flex-wrap gap-4 text-sm font-medium text-[#FC6B31]">
              {incident.riderPhone && <a href={`tel:${incident.riderPhone}`}>Call {incident.riderName ?? "rider"}</a>}
              {incident.customerPhone && <a href={`tel:${incident.customerPhone}`}>Call customer</a>}
              <DocumentLink label="Photo" url={incident.evidenceUrl} />
            </div>
            <div className="flex flex-wrap gap-3">
              {incident.status === "OPEN" && <PrimaryButton variant="outline" disabled={!!busy} onClick={() => handle(incident, "IN_REVIEW")}>I&apos;m on it</PrimaryButton>}
              <PrimaryButton disabled={!!busy} isBusy={busy === incident.id} onClick={() => setClosing({ incident, status: "RESOLVED" })}>Resolved</PrimaryButton>
              <PrimaryButton variant="outline" disabled={!!busy} onClick={() => setClosing({ incident, status: "DISMISSED" })}>Dismiss</PrimaryButton>
            </div>
          </li>
        ))}
      </ul>
      {closing && (
        <ReasonModal
          title={closing.status === "RESOLVED" ? "Mark as resolved" : "Dismiss this report"}
          label="What was done, or why isn't anything needed?"
          action="Save"
          onClose={() => setClosing(null)}
          onSubmit={(note) => handle(closing.incident, closing.status, note)}
        />
      )}
    </div>
  );
}
