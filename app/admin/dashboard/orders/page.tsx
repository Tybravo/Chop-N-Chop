"use client";

import { Suspense, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PackageSearch } from "lucide-react";
import { LiveTable } from "@/components/admin/LiveTable";
import { ORDER_COLUMNS } from "@/components/admin/order-columns";
import { dashboardService } from "@/services/admin/dashboard.service";

export default function OrdersPage() {
  return <Suspense><Orders /></Suspense>;
}

function Orders() {
  const search = useSearchParams().get("search") ?? undefined;
  const load = useCallback((page: number) => dashboardService.getOrders(page, search), [search]);

  return (
    <div className="space-y-4">
      {/* Another search starts at its first page again */}
      <LiveTable key={search} title={search ? `Orders with "${search}"` : "All Orders"} icon={PackageSearch} noun="orders" load={load} columns={ORDER_COLUMNS} />
      {search && <Link href="/admin/dashboard/orders" className="inline-block text-sm font-semibold text-[#c9480f] dark:text-orange-400 hover:underline">Show all orders</Link>}
    </div>
  );
}
