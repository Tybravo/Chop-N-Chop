"use client";

import { useState } from "react";
import { Modal } from "@/components/Modal";
import { TextField } from "@/components/rider/common/FormField";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useAction } from "@/hooks/useAction";

export interface Decision {
  title: string;
  text: string;
  /** Asks for a reason or note under this label. */
  noteLabel?: string;
  confirm: string;
  action: (note: string) => Promise<unknown>;
  /** Shown afterwards; leave it out if the action reports by itself. */
  done?: string;
}

interface DecisionModalProps {
  decision: Decision;
  onClose: () => void;
  onDone: (message?: string) => void;
  /** It may have worked although its answer got lost. */
  onFailed: () => void;
}

/** Shows what is about to happen once more before money moves. */
export function DecisionModal({ decision, onClose, onDone, onFailed }: DecisionModalProps) {
  const [note, setNote] = useState("");
  const { busy, error, setError, run } = useAction();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await run("decide", () => decision.action(note.trim()))) onDone(decision.done);
    else onFailed();
  };

  return (
    <Modal isOpen onClose={() => { if (!busy) onClose(); }} title={decision.title}>
      <form onSubmit={submit} className="space-y-5">
        <p className="text-sm text-gray-700 dark:text-gray-300">{decision.text}</p>
        {decision.noteLabel && <TextField label={decision.noteLabel} value={note} onChange={setNote} maxLength={100} required autoFocus />}
        <Notice text={error} onClose={() => setError("")} />
        <div className="grid grid-cols-2 gap-3">
          <PrimaryButton variant="outline" onClick={onClose} disabled={!!busy}>Go back</PrimaryButton>
          <PrimaryButton type="submit" isBusy={!!busy} disabled={!!decision.noteLabel && !note.trim()}>{decision.confirm}</PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}
