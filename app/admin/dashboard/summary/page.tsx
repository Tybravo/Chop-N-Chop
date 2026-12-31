"use client";

import { StatCard } from "@/components/admin/cards/StatCard";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { PageTitle } from "@/components/rider/common/PageTitle";
import { useLoad } from "@/hooks/useLoad";
import { LIVE_MS } from "@/hooks/useRefresh";
import { naira } from "@/lib/order-labels";
import { dashboardService } from "@/services/admin/dashboard.service";

export default function SummaryPage() {
  const { data, error, reload } = useLoad(dashboardService.getOverview, LIVE_MS);
  if (!data) return <LoadState error={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageTitle title="Platform Summary" />
      <Notice text={error && "Couldn't get the latest changes. We'll keep trying."} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard title="Orders today" value={data.ordersToday} note={`${data.ordersYesterday} yesterday`} emoji="🍔" />
        <StatCard title="Paid today" value={data.paidToday} emoji="🥗" />
        <StatCard title="Received today" value={naira(data.receivedToday)} note={`${naira(data.receivedYesterday)} yesterday`} emoji="💰" />
        <StatCard title="To deliver" value={data.toDeliver} note="Paid orders, all days" emoji="📦" />
        <StatCard title="Delivered today" value={data.deliveredToday} emoji="✅" />
        <StatCard title="Not delivered" value={data.notDelivered} note="Need a decision" emoji="🚫" />
        <StatCard title="Customers" value={data.customers.toLocaleString()} note={`${data.newCustomersThisWeek} new in the last 7 days`} emoji="👥" />
        <StatCard title="Approved vendors" value={data.activeVendors} emoji="🏪" />
        <StatCard title="Riders online" value={data.activeRiders} emoji="🛵" />
      </div>
    </div>
  );
}
