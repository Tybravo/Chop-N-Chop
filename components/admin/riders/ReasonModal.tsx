"use client";

import { useId, useState } from "react";
import { Modal } from "@/components/Modal";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";

interface ReasonModalProps {
  title: string;
  label: string;
  action: string;
  onClose: () => void;
  onSubmit: (reason: string) => void;
}

export function ReasonModal({ title, label, action, onClose, onSubmit }: ReasonModalProps) {
  const id = useId();
  const [reason, setReason] = useState("");
  return (
    <Modal isOpen onClose={onClose} title={title}>
      <form onSubmit={(e) => { e.preventDefault(); onSubmit(reason.trim()); }} className="space-y-4">
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <textarea id={id} rows={3} maxLength={500} autoFocus required value={reason} onChange={(e) => setReason(e.target.value)} className="block w-full p-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-[#FC6B31] bg-white dark:bg-gray-800 text-gray-900 dark:text-white" />
        <PrimaryButton type="submit" className="w-full" disabled={!reason.trim()}>{action}</PrimaryButton>
      </form>
    </Modal>
  );
}
