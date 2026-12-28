"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import { useState } from "react";
import { CalendarClock } from "lucide-react";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { EmptyState, PageTitle } from "@/components/rider/common/PageTitle";
import { DropCard } from "@/components/vendor/drops/DropCard";
import { useLoad } from "@/hooks/useLoad";
import { vendorDropService } from "@/services/vendor/drop.service";

export default function VendorDropsPage() {
  const { data: drops, error, reload } = useLoad(vendorDropService.getDrops, LIVE_MS);
  const { data: dishes, error: dishesError, reload: reloadDishes } = useLoad(vendorDropService.getDishes);
  const [saved, setSaved] = useState("");

  if (!drops || !dishes) {
    return <LoadState error={error || dishesError} onRetry={() => { void reload(); void reloadDishes(); }} />;
  }

  return (
    <div className="space-y-5">
      <PageTitle title="Drops" />
      <p className="text-sm text-gray-500 dark:text-gray-400">Put your meals on sale in a drop. When its orders have closed, cook what was sold and bring it to the hub.</p>
      <Notice text={error && "Couldn't get the latest changes. We'll keep trying."} />
      <Notice text={saved} tone="success" onClose={() => setSaved("")} />
      {drops.length === 0
        ? <EmptyState icon={CalendarClock} title="No drops planned yet" text="New drops appear here by themselves." />
        : (
          <div className="grid gap-4 xl:grid-cols-2 items-start">
            {drops.map((drop) => (
              <DropCard key={drop.dropMenuId} drop={drop} dishes={dishes} onSaved={async (message) => { setSaved(message); await reload(); }} />
            ))}
          </div>
        )}
    </div>
  );
}
