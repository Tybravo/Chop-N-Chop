import axios from "axios";
import { useRef, useState } from "react";
import { formatApiError } from "@/lib/format-error";

const NO_CONNECTION = "We couldn't reach ChopnChop, so we don't know if that was saved. Check your connection and the status here, then try again.";

/** Runs one action at a time and keeps the message to show for it. `run` returns whether it worked. */
export function useAction() {
  const [busy, setBusy] = useState("");
  const running = useRef(false); // A second click can come before the button shows that it is busy
  const [error, setError] = useState("");

  const run = async (name: string, action: () => Promise<unknown>): Promise<boolean> => {
    if (running.current) return false;
    running.current = true;
    setBusy(name);
    setError("");
    try {
      await action();
      return true;
    } catch (err: unknown) {
      setError(axios.isAxiosError(err) && !err.response ? NO_CONNECTION : formatApiError(err));
      return false;
    } finally {
      running.current = false;
      setBusy("");
    }
  };

  return { busy, error, setError, run };
}
