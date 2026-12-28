import axios from "axios";
import { useState } from "react";
import { formatApiError } from "@/lib/format-error";

const NO_CONNECTION = "We couldn't reach ChopnChop, so we don't know if that was saved. Check your connection and the status here, then try again.";

/** Runs one action at a time and keeps the message to show for it. `run` returns whether it worked. */
export function useAction() {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const run = async (name: string, action: () => Promise<unknown>): Promise<boolean> => {
    if (busy) return false;
    setBusy(name);
    setError("");
    try {
      await action();
      return true;
    } catch (err: unknown) {
      setError(axios.isAxiosError(err) && !err.response ? NO_CONNECTION : formatApiError(err));
      return false;
    } finally {
      setBusy("");
    }
  };

  return { busy, error, setError, run };
}
