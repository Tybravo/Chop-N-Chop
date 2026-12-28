"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { InstallAppBanner } from "@/components/install/InstallAppBanner";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { PageTitle } from "@/components/rider/common/PageTitle";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { useVendorAuth } from "@/context/VendorAuthContext";
import { useLoad } from "@/hooks/useLoad";
import { LIVE_MS } from "@/hooks/useRefresh";
import { mealName, shortDay, shortMoment } from "@/lib/drop-times";
import type { Tone } from "@/lib/rider-labels";
import { vendorDropService, type VendorDrop } from "@/services/vendor/drop.service";

const APPLICATION: Record<string, { label: string; tone: Tone }> = {
  APPROVED: { label: "Vendor approved", tone: "green" },
  PENDING: { label: "Waiting for approval", tone: "yellow" },
  REJECTED: { label: "Application rejected", tone: "red" },
  SUSPENDED: { label: "Suspended", tone: "gray" },
};

const DOCUMENTS: Record<string, { label: string; tone: Tone }> = {
  NOT_SUBMITTED: { label: "Documents not sent", tone: "gray" },
  PENDING_REVIEW: { label: "Documents in review", tone: "yellow" },
  APPROVED: { label: "Documents verified", tone: "green" },
  REJECTED: { label: "Documents rejected", tone: "red" },
};

const soldIn = (drop: VendorDrop) => drop.meals.reduce((sum, meal) => sum + meal.soldQty, 0);

export default function VendorDashboardPage() {
  const { user } = useVendorAuth();
  const { email } = useParams<{ email: string }>();
  const { data: drops, error, reload } = useLoad(vendorDropService.getDrops, LIVE_MS);
  if (!user || !drops) return <LoadState error={error} onRetry={reload} />;

  const sellingIn = drops.filter((drop) => drop.meals.length > 0);
  const facts = [
    { label: "Meals sold, still to deliver", value: sellingIn.reduce((sum, drop) => sum + soldIn(drop), 0) },
    { label: "Drops you sell in", value: sellingIn.length },
    { label: "Drops you can still join", value: drops.filter((drop) => drop.acceptsMeals && drop.meals.length === 0).length },
  ];

  return (
    <div className="space-y-6">
      <PageTitle title={user.businessName}>
        <span className="flex flex-wrap gap-2">
          {user.vendorStatus && <StatusChip {...APPLICATION[user.vendorStatus]} />}
          {user.kycStatus && <StatusChip {...DOCUMENTS[user.kycStatus]} />}
        </span>
      </PageTitle>
      <InstallAppBanner />
      <Notice text={error && "Couldn't get the latest changes. We'll keep trying."} />
      <dl className="grid sm:grid-cols-3 gap-4">
        {facts.map(({ label, value }) => (
          <div key={label} className="admin-card p-5 flex flex-col-reverse">
            <dt className="text-sm text-gray-500 dark:text-gray-400">{label}</dt>
            <dd className="text-3xl font-bold text-gray-900 dark:text-white">{value.toLocaleString()}</dd>
          </div>
        ))}
      </dl>
      <section className="admin-card">
        <div className="p-5 flex items-center justify-between gap-3 border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Coming drops</h2>
          <Link href={`/vendor/${email}/drops`} className="text-sm font-semibold text-[#c9480f] dark:text-orange-400 hover:underline">Choose your meals</Link>
        </div>
        {drops.length === 0 ? <p className="p-5 text-sm text-gray-500 dark:text-gray-400">No drops are planned yet. New ones appear here by themselves.</p> : (
          <ul className="divide-y divide-gray-100 dark:divide-gray-800">
            {drops.map((drop) => (
              <li key={drop.dropMenuId} className="p-5 flex items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{mealName(drop.category)}, {shortDay(drop.deliveryDate)}</p>
                  {drop.ordersCloseAt && <p className="text-gray-500 dark:text-gray-400">Orders close {shortMoment(drop.ordersCloseAt)}</p>}
                </div>
                <p className="text-right font-medium text-gray-900 dark:text-white">{drop.meals.length === 0 ? "Not selling" : `${soldIn(drop)} sold`}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
