"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StatCard } from "@/components/admin/cards/StatCard";
import { TableRows } from "@/components/admin/LiveTable";
import { ORDER_COLUMNS } from "@/components/admin/order-columns";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { PageTitle } from "@/components/rider/common/PageTitle";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { useLoad } from "@/hooks/useLoad";
import { LIVE_MS } from "@/hooks/useRefresh";
import { naira } from "@/lib/order-labels";
import { BATCH_STATUS, batchNumber, dayAndTime, FAILURE_REASONS, INCIDENT_TYPES } from "@/lib/rider-labels";
import { dashboardService } from "@/services/admin/dashboard.service";
import { riderService } from "@/services/admin/rider.service";
import { lagosToday } from "@/lib/lagos-time";
import type { BatchDetails, Incident } from "@/types/rider";

const SHOWN = 8;
const PROBLEMS = { ...FAILURE_REASONS, ...INCIDENT_TYPES } as Record<string, string>;

const loadOrders = async () => (await dashboardService.getOrders(0)).content.slice(0, SHOWN);
const loadBatches = () => riderService.getBatches(lagosToday());
const loadIncidents = () => riderService.getIncidents();

export default function AdminDashboardPage() {
  const { data, error, reload } = useLoad(dashboardService.getOverview, LIVE_MS);
  const orders = useLoad(loadOrders, LIVE_MS);
  const batches = useLoad(loadBatches, LIVE_MS);
  const incidents = useLoad(loadIncidents, LIVE_MS);

  if (!data) return <LoadState error={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageTitle title="Today's Drop Operations"><MoreLink href="/admin/dashboard/summary" label="View full summary" /></PageTitle>
      <Notice text={error && "Couldn't get the latest changes. We'll keep trying."} />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard title="Orders today" value={data.ordersToday} note={`${data.ordersYesterday} yesterday`} emoji="🍔" />
        <StatCard title="Received today" value={naira(data.receivedToday)} note={`${data.paidToday} ${data.paidToday === 1 ? "order" : "orders"} paid`} emoji="💰" />
        <StatCard title="To deliver" value={data.toDeliver} note={`${data.deliveredToday} delivered today`} emoji="📦" />
        <StatCard title="Riders online" value={data.activeRiders} emoji="🛵" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <Section title="Newest orders" href="/admin/dashboard/orders" label="All orders" className="xl:col-span-2" list={orders} empty="No orders yet.">
          {(rows) => <TableRows rows={rows} columns={ORDER_COLUMNS} />}
        </Section>
        <div className="space-y-6">
          <Section title="Today's batches" href="/admin/dashboard/riders" label="Manage" list={batches} empty="No batches today.">
            {(rows) => <ul className="divide-y divide-gray-100 dark:divide-gray-800">{rows.map((row) => <BatchRow key={row.batch.batchId} {...row} />)}</ul>}
          </Section>
          <Section title="Open problems" href="/admin/dashboard/riders" label="Handle" list={incidents} empty="No open problems.">
            {(rows) => <ul className="divide-y divide-gray-100 dark:divide-gray-800">{rows.slice(0, SHOWN).map((row) => <IncidentRow key={row.id} {...row} />)}</ul>}
          </Section>
        </div>
      </div>
    </div>
  );
}

function MoreLink({ href, label }: { href: string; label: string }) {
  return <Link href={href} className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-[#c9480f] dark:text-orange-400 hover:underline">{label} <ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>;
}

interface SectionProps<T> {
  title: string;
  href: string;
  label: string;
  className?: string;
  list: { data: T[] | null; error: string };
  /** Shown when the list is empty. */
  empty: string;
  children: (rows: T[]) => React.ReactNode;
}

function Section<T>({ title, href, label, className = "", list: { data, error }, empty, children }: SectionProps<T>) {
  return (
    <section aria-label={title} className={`admin-card shadow-sm overflow-hidden ${className}`}>
      <div className="px-6 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h2>
        <MoreLink href={href} label={label} />
      </div>
      {data?.length ? children(data) : <p className="p-6 text-sm text-gray-500 dark:text-gray-400">{data ? empty : error || "Loading"}</p>}
    </section>
  );
}

function BatchRow({ batch, riderName, stops }: BatchDetails) {
  const { label, tone } = batch.status === "PENDING_ASSIGNMENT" ? { label: "Needs a rider", tone: "yellow" as const } : BATCH_STATUS[batch.status];
  const finished = stops.filter((stop) => stop.finishedAt).length;
  return (
    <li className="px-6 py-4 flex items-start justify-between gap-3 text-sm">
      <div>
        <p className="font-semibold text-gray-900 dark:text-white">{riderName ?? "No rider yet"}</p>
        <p className="text-gray-500 dark:text-gray-400">{[batchNumber(batch.batchId), batch.zoneName, `${finished} of ${batch.orders} stops done`].filter(Boolean).join(", ")}</p>
      </div>
      <StatusChip label={label} tone={tone} />
    </li>
  );
}

function IncidentRow({ type, occurredAt, riderName, status }: Incident) {
  return (
    <li className="px-6 py-4 flex items-start justify-between gap-3 text-sm">
      <div>
        <p className="font-semibold text-gray-900 dark:text-white">{PROBLEMS[type] ?? type}</p>
        <p className="text-gray-500 dark:text-gray-400">{[riderName, dayAndTime(occurredAt)].filter(Boolean).join(", ")}</p>
      </div>
      <StatusChip label={status === "OPEN" ? "New" : "Being handled"} tone={status === "OPEN" ? "red" : "yellow"} />
    </li>
  );
}
