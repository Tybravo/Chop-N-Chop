"use client";

import { useId, useState } from "react";
import { Modal } from "@/components/Modal";
import { FileField } from "@/components/rider/common/FileField";
import { SelectField } from "@/components/rider/common/FormField";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useAction } from "@/hooks/useAction";
import { INCIDENT_TYPES } from "@/lib/rider-labels";
import { profileService } from "@/services/rider/profile.service";
import { reportService } from "@/services/rider/report.service";
import { IncidentType } from "@/types/rider";

interface ReportModalProps {
  batchId?: string;
  /** What it is about when the rider doesn't have to choose, for example "My earnings". */
  about?: string;
  onClose: () => void;
  onReported: () => void;
}

/** Tells operations about a problem or concern. On a delivery it doesn't end the stop. */
export function ReportModal({ batchId, about, onClose, onReported }: ReportModalProps) {
  const notesId = useId();
  const [type, setType] = useState<IncidentType | "">(about ? "OTHER" : "");
  const [notes, setNotes] = useState("");
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const { busy, error, setError, run } = useAction();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!type) return;
    const isSent = await run("report", () => reportService.send({
      batchId, incidentType: type, notes: about ? `${about}: ${notes.trim()}` : notes.trim(), evidenceUrl: evidenceUrl || undefined,
    }));
    if (isSent) onReported();
  };

  return (
    <Modal isOpen onClose={onClose} title={about ? "Raise a concern" : "Report a problem"}>
      <form onSubmit={submit} className="space-y-5">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {about ? `About: ${about}. Operations will look into it and you can follow it under Help.` : "Operations see this straight away. If you're in danger, get to safety and call 112 first."}
        </p>
        {!about && (
          <SelectField label="What happened?" value={type} onChange={(value) => setType(value as IncidentType)} required>
            <option value="">Choose...</option>
            {Object.entries(INCIDENT_TYPES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </SelectField>
        )}
        <div>
          <label htmlFor={notesId} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Details</label>
          <textarea id={notesId} rows={3} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} required placeholder={about ? "What is wrong, and what did you expect?" : "What happened, and what do you need?"} className="block w-full p-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-[#FC6B31] bg-white dark:bg-gray-800 text-gray-900 dark:text-white" />
        </div>
        <FileField label="Photo (optional)" url={evidenceUrl} upload={profileService.uploadDocument} onUploaded={setEvidenceUrl} />
        <Notice text={error} onClose={() => setError("")} />
        <PrimaryButton type="submit" className="w-full" isBusy={!!busy}>Send report</PrimaryButton>
      </form>
    </Modal>
  );
}
