import { useEffect, useState } from "react";
import { currentPosition } from "@/lib/map-location";
import { deliveryService } from "@/services/rider/delivery.service";

const EVERY_MS = 10_000;
const PERMISSION_DENIED = 1;

export type SharingState = "starting" | "sharing" | "refused" | "failed";

/**
 * Shares where the rider is with the customer of this order, as long as the page is open.
 * Browsers stop this when the page is in the background; it goes on when the rider comes back.
 */
export function useSharedPosition(orderId: string | undefined): SharingState {
  const [state, setState] = useState<SharingState>("starting");

  useEffect(() => {
    if (!orderId) return;
    let isCurrent = true;
    let isSending = false;
    let timer: ReturnType<typeof setTimeout>;
    let screenLock: WakeLockSentinel | undefined;

    const send = async () => {
      if (isSending || document.visibilityState !== "visible") return;
      isSending = true;
      clearTimeout(timer);
      try {
        const position = await currentPosition();
        if (!isCurrent) return;
        await deliveryService.sharePosition(position, orderId);
        if (isCurrent) setState("sharing");
      } catch (error) {
        const isRefused = error instanceof GeolocationPositionError && error.code === PERMISSION_DENIED;
        if (isCurrent) setState(isRefused ? "refused" : "failed");
      } finally {
        isSending = false;
        if (isCurrent) timer = setTimeout(send, EVERY_MS);
      }
    };

    // A locked phone stops sharing. The lock is lost whenever the page is hidden
    const keepScreenOn = async () => {
      try {
        const lock = await navigator.wakeLock?.request("screen");
        if (isCurrent) screenLock = lock;
        else await lock?.release();
      } catch {
        // For example when the battery is low
      }
    };

    const start = () => {
      if (document.visibilityState !== "visible") return;
      void keepScreenOn();
      void send();
    };
    start();
    document.addEventListener("visibilitychange", start);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", start);
      void screenLock?.release();
    };
  }, [orderId]);

  return state;
}
