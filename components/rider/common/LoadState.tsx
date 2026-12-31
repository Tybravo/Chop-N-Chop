import { Loader2 } from "lucide-react";
import { Notice } from "./Notice";
import { PrimaryButton } from "./PrimaryButton";

/** What a page shows while it has no data yet. */
export function LoadState({ error, onRetry }: { error: string; onRetry: () => void }) {
  if (!error) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[#FC6B31]" aria-label="Loading" />
      </div>
    );
  }
  return (
    <div className="max-w-md mx-auto pt-12 space-y-4">
      <Notice text={error} />
      <PrimaryButton onClick={onRetry} className="w-full">Try again</PrimaryButton>
    </div>
  );
}
