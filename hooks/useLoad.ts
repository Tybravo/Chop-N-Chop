import { useCallback, useEffect, useRef, useState } from "react";
import { formatApiError } from "@/lib/format-error";

/**
 * Loads data when the page opens, when the user comes back to it and, if wanted, regularly.
 * After a failed reload the last data stays, because riders often lose their connection.
 * `load` has to be stable (a service method or useCallback).
 */
export function useLoad<T>(load: () => Promise<T>, everyMs?: number) {
  const [loaded, setLoaded] = useState<{ by: typeof load; data: T } | null>(null);
  const [error, setError] = useState("");
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const call = ++latest.current;
    try {
      const result = await load();
      if (call !== latest.current) return;
      setLoaded({ by: load, data: result });
      setError("");
    } catch (err: unknown) {
      if (call === latest.current) setError(formatApiError(err, "Couldn't load this. Please try again."));
    }
  }, [load]);

  useEffect(() => {
    const calls = latest;
    const reloadIfVisible = () => { if (document.visibilityState === "visible") void reload(); };
    void Promise.resolve().then(reload);
    document.addEventListener("visibilitychange", reloadIfVisible);
    window.addEventListener("online", reloadIfVisible);
    const timer = everyMs ? setInterval(reloadIfVisible, everyMs) : undefined;
    return () => {
      calls.current++; // Answers that arrive after this are ignored
      document.removeEventListener("visibilitychange", reloadIfVisible);
      window.removeEventListener("online", reloadIfVisible);
      clearInterval(timer);
    };
  }, [reload, everyMs]);

  // Data of another day or batch must not pass for the one asked for now
  const data = loaded?.by === load ? loaded.data : null;
  return { data, error, isLoading: data === null && !error, reload };
}
