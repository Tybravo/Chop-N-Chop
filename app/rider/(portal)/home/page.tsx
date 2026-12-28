"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import Link from "next/link";
import { ArrowRight, Package } from "lucide-react";
import { InstallAppBanner } from "@/components/install/InstallAppBanner";
import { BatchSummary } from "@/components/rider/batches/BatchSummary";
import { Notice } from "@/components/rider/common/Notice";
import { EmptyState, PageTitle } from "@/components/rider/common/PageTitle";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { NextStep } from "@/components/rider/home/NextStep";
import { useRiderAuth } from "@/context/RiderAuthContext";
import { useLoad } from "@/hooks/useLoad";
import { BATCH_STATUS, naira } from "@/lib/rider-labels";
import { lagosToday } from "@/lib/lagos-time";
import { deliveryService } from "@/services/rider/delivery.service";
import { earningsService } from "@/services/rider/earnings.service";

export default function RiderHomePage() {
  const { rider } = useRiderAuth();
  const batches = useLoad(deliveryService.getMyBatches, LIVE_MS);
  const earnings = useLoad(earningsService.getEarnings, LIVE_MS);
  if (!rider) return null;

  const history = earnings.data?.recentHistory ?? [];
  const today = history.filter((earning) => earning.createdAt.startsWith(lagosToday()));
  const stats = [
    { label: "Earned today", value: naira(today.reduce((sum, earning) => sum + earning.amount, 0)) },
    { label: "Batches today", value: today.length },
    { label: "Batches in total", value: history.length },
  ];
  const next = batches.data?.[0];

  return (
    <div className="space-y-6">
      <PageTitle title={`Hello, ${rider.firstName}`} />
      <InstallAppBanner />
      <NextStep rider={rider} />
      <Notice text={batches.error || earnings.error} />

      <section aria-label="Your work" className="grid grid-cols-3 gap-3 sm:gap-4">
        {stats.map(({ label, value }) => (
          <div key={label} className="admin-card p-4 sm:p-6">
            <p className="text-xs sm:text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
            <p className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white mt-2">{earnings.data ? value : "-"}</p>
          </div>
        ))}
      </section>

      {next && (
        <section className="admin-card p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Your next batch</h2>
            <StatusChip {...BATCH_STATUS[next.batch.status]} />
          </div>
          <BatchSummary batch={next.batch} />
          <Link href={`/rider/deliveries/${next.batch.batchId}`} className="flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-medium text-white bg-[#FC6B31] hover:bg-[#e35014] transition-colors">
            Open batch <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      )}
      {batches.data && !next && (
        <EmptyState icon={Package} title="No batch yet" text="When operations give you a batch, it shows up here.">
          <Link href="/rider/batches" className="inline-block text-sm font-medium text-[#FC6B31] hover:text-[#e35014]">See open batches</Link>
        </EmptyState>
      )}
    </div>
  );
}
