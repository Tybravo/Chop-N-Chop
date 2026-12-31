import { useEffect, useRef } from "react";

/** How often open pages fetch what others changed. */
export const LIVE_MS = 20_000;

/**
 * Calls `refresh` regularly, when the user comes back to the page and when the connection is back.
 * Not when the page opens, and not while nobody can see it.
 */
export function useRefresh(refresh: () => unknown, everyMs: number | null = LIVE_MS) {
  const latest = useRef(refresh);
  useEffect(() => { latest.current = refresh; });

  useEffect(() => {
    const refreshIfVisible = () => {
      if (document.visibilityState !== "visible") return;
      // What is on screen stays; the next try follows by itself
      Promise.resolve(latest.current()).catch((error) => console.warn("Couldn't refresh this page", error));
    };
    document.addEventListener("visibilitychange", refreshIfVisible);
    window.addEventListener("online", refreshIfVisible);
    const timer = everyMs === null ? undefined : setInterval(refreshIfVisible, everyMs);
    return () => {
      document.removeEventListener("visibilitychange", refreshIfVisible);
      window.removeEventListener("online", refreshIfVisible);
      clearInterval(timer);
    };
  }, [everyMs]);
}
