"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { PinForm } from "@/components/customer/auth/PinForm";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { useLoad } from "@/hooks/useLoad";
import { authService } from "@/services/customer/auth.service";

const loadHasPin = async () => ({ hasPin: await authService.hasPin() });

/** Creates the customer's PIN, or changes the one they have. */
export function PinDialog({ onClose }: { onClose: () => void }) {
  const { data, error, reload } = useLoad(loadHasPin);
  const [isSaved, setIsSaved] = useState(false);
  const title = !data ? "Security PIN" : data.hasPin ? "Change your PIN" : "Create your PIN";

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-[32px] p-6 shadow-2xl border border-orange-100 dark:border-zinc-800 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-gray-900 dark:text-white">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="p-1 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
            <X className="w-5 h-5" />
          </button>
        </div>
        {isSaved ? <Notice text="Your PIN is saved. Use it with your email the next time you sign in." tone="success" />
          : !data ? <LoadState error={error} onRetry={reload} />
          : <PinForm hasPin={data.hasPin} cancelLabel="Cancel" onCancel={onClose} onSaved={() => setIsSaved(true)} />}
      </div>
    </div>
  );
}
