"use client";

import { CalendarX } from "lucide-react";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { EmptyState, PageTitle } from "@/components/rider/common/PageTitle";
import { useHubAuth } from "@/context/HubAuthContext";
import { useHubDrop } from "@/context/HubDropContext";
import { dropName } from "@/lib/hub-labels";
import { HubDrop } from "@/types/hub";

interface DropPageProps {
  title: string;
  children: (hubId: string, drop: HubDrop) => React.ReactNode;
}

/** The frame of every hub screen: its title, the choice of the drop and what to show without one. */
export function DropPage({ title, children }: DropPageProps) {
  const { work } = useHubAuth();
  const { drops, drop, choose, error, reload } = useHubDrop();

  if (!drops) return <LoadState error={error} onRetry={reload} />;
  if (!work?.hub) return null;
  return (
    <div className="space-y-6">
      <PageTitle title={title}>
        {drops.length > 0 && (
          <div role="group" aria-label="Drop" className="flex flex-wrap gap-2">
            {drops.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={option.id === drop?.id}
                onClick={() => choose(option.id)}
                className={`px-4 py-2 rounded-full border text-sm font-medium transition-colors ${option.id === drop?.id ? "bg-[#FC6B31] border-[#FC6B31] text-white" : "border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-[#FC6B31]"}`}
              >
                {dropName(option)}
              </button>
            ))}
          </div>
        )}
      </PageTitle>
      <Notice text={error} />
      {drop ? children(work.hub.id, drop) : <EmptyState icon={CalendarX} title="No drop today" text="Meals and orders show up here on the day of a drop." />}
    </div>
  );
}
