"use client";

import { LocateFixed, LocateOff } from "lucide-react";
import { useSharedPosition, type SharingState } from "@/hooks/useSharedPosition";

const TEXTS: Record<SharingState, string> = {
  starting: "Finding your position…",
  sharing: "The customer of your open stop can see you on the map. Come back to this page after using your map app: sharing stops while it's closed.",
  refused: "Your phone doesn't share your position, so the customer can't see you coming. Allow location for this site in your browser's settings.",
  failed: "Your position can't be shared right now. We'll keep trying. You can carry on with your deliveries.",
};

export function PositionSharing({ orderId }: { orderId: string | undefined }) {
  const state = useSharedPosition(orderId);
  const isFine = state === "sharing" || state === "starting";
  const Icon = isFine ? LocateFixed : LocateOff;
  return (
    <p role="status" className={`flex items-start gap-3 p-4 border rounded-lg text-sm ${isFine
      ? "bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300"
      : "bg-yellow-50 dark:bg-yellow-900/30 border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-300"}`}
    >
      <Icon className="w-5 h-5 shrink-0" />
      {TEXTS[state]}
    </p>
  );
}
