"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import { useState } from "react";
import { LifeBuoy, MessageCircleWarning } from "lucide-react";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { EmptyState, PageTitle } from "@/components/rider/common/PageTitle";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { ReportModal } from "@/components/rider/support/ReportModal";
import { useLoad } from "@/hooks/useLoad";
import { batchNumber, dayAndTime, INCIDENT_TYPES, REPORT_STATUS } from "@/lib/rider-labels";
import { reportService } from "@/services/rider/report.service";

export default function RiderHelpPage() {
  const { data, error, reload } = useLoad(reportService.getMine, LIVE_MS);
  const [isReporting, setIsReporting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  if (!data) return <LoadState error={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageTitle title="Help">
        <PrimaryButton onClick={() => { setIsSent(false); setIsReporting(true); }}><MessageCircleWarning className="w-4 h-4" /> Report a problem</PrimaryButton>
      </PageTitle>
      <Notice text={error} />
      {isSent && <Notice tone="success" text="Operations have your report." onClose={() => setIsSent(false)} />}
      {data.length === 0 ? (
        <EmptyState icon={LifeBuoy} title="No reports yet" text="Tell us when something goes wrong. You can follow what happens with it here." />
      ) : (
        <ul className="admin-card divide-y divide-gray-100 dark:divide-gray-800">
          {data.map((report) => (
            <li key={report.id} className="px-6 py-4 flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-sm text-gray-900 dark:text-white">{INCIDENT_TYPES[report.type]}</p>
                {report.notes && <p className="text-sm text-gray-600 dark:text-gray-300 mt-0.5">{report.notes}</p>}
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{dayAndTime(report.occurredAt)}{report.batchId && `, Batch ${batchNumber(report.batchId)}`}</p>
              </div>
              <StatusChip {...REPORT_STATUS[report.status]} />
            </li>
          ))}
        </ul>
      )}
      {isReporting && <ReportModal onClose={() => setIsReporting(false)} onReported={() => { setIsReporting(false); setIsSent(true); void reload(); }} />}
    </div>
  );
}
