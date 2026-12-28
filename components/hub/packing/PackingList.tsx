"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import { useCallback, useState } from "react";
import { CheckCircle, Clock, Package } from "lucide-react";
import { PackModal } from "@/components/hub/packing/PackModal";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { EmptyState } from "@/components/rider/common/PageTitle";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { useLoad } from "@/hooks/useLoad";
import { count, outstanding } from "@/lib/hub-labels";
import { dayAndTime } from "@/lib/rider-labels";
import { hubService } from "@/services/hub/hub.service";
import { ExpectedVendor, PackingOrder } from "@/types/hub";

interface OrderCardProps {
  order: PackingOrder;
  vendors: Map<string, ExpectedVendor>;
  onPack: () => void;
}

function OrderCard({ order, vendors, onPack }: OrderCardProps) {
  // Accepted vendors may still have brought too little for everybody
  const short = [...new Set(order.items.map(({ vendorId }) => vendorId))]
    .map((vendorId) => vendors.get(vendorId))
    .filter((vendor) => vendor?.accepted && outstanding(vendor) > 0);

  return (
    <li className="admin-card p-6 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold tracking-wider text-gray-900 dark:text-white">{order.reference}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">{order.zoneName}{order.deliverFrom && `, ${dayAndTime(order.deliverFrom)}`}</p>
        </div>
        {order.packageCount !== null && <StatusChip label={count(order.packageCount, "package")} tone="green" />}
      </div>
      <ul className="space-y-2 text-sm">
        {order.items.map((item) => (
          <li key={item.itemId} className="flex items-start gap-2 text-gray-900 dark:text-white">
            {item.received
              ? <CheckCircle className="w-4 h-4 mt-0.5 shrink-0 text-green-600 dark:text-green-400" aria-label="Received" />
              : <Clock className="w-4 h-4 mt-0.5 shrink-0 text-yellow-600 dark:text-yellow-400" aria-label="Not here yet" />}
            <span>
              <span className="font-semibold">{item.quantity} ×</span> {item.name}
              <span className="text-gray-500 dark:text-gray-400"> from {vendors.get(item.vendorId)?.name ?? "a vendor"}</span>
            </span>
          </li>
        ))}
      </ul>
      {order.readyToPack && (
        <>
          {short.length > 0 && (
            <p className="text-sm text-red-600 dark:text-red-400">
              {short.map((vendor) => vendor?.name).join(" and ")} brought too little. Pack this order only if you have all its meals.
            </p>
          )}
          <PrimaryButton className="w-full" onClick={onPack}>Pack</PrimaryButton>
        </>
      )}
    </li>
  );
}

export function PackingList({ hubId, dropId }: { hubId: string; dropId: string }) {
  const load = useCallback(async () => {
    const [orders, expected] = await Promise.all([hubService.getOrders(hubId, dropId), hubService.getExpected(hubId, dropId)]);
    return { orders, vendors: new Map(expected.vendors.map((vendor) => [vendor.vendorId, vendor])) };
  }, [hubId, dropId]);
  const { data, error, reload } = useLoad(load, LIVE_MS);
  const [packing, setPacking] = useState<PackingOrder | null>(null);
  const [message, setMessage] = useState("");

  if (!data) return <LoadState error={error} onRetry={reload} />;

  const sections = [
    { title: "Ready to pack", orders: data.orders.filter((order) => order.readyToPack) },
    { title: "Waiting for meals", orders: data.orders.filter((order) => !order.readyToPack && order.packageCount === null) },
    { title: "Packed", orders: data.orders.filter((order) => order.packageCount !== null) },
  ].filter(({ orders }) => orders.length > 0);

  const finish = (text: string) => {
    setPacking(null);
    setMessage(text);
    void reload();
  };

  return (
    <>
      <Notice text={error} />
      <Notice tone="success" text={message} onClose={() => setMessage("")} />
      {sections.length === 0 && <EmptyState icon={Package} title="No orders at the hub" text="Paid orders show up here until a rider has collected them." />}
      {sections.map(({ title, orders }) => (
        <section key={title} className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{title} ({orders.length})</h2>
          <ul className="grid md:grid-cols-2 gap-4 items-start">
            {orders.map((order) => <OrderCard key={order.orderId} order={order} vendors={data.vendors} onPack={() => setPacking(order)} />)}
          </ul>
        </section>
      ))}
      {packing && <PackModal order={packing} onClose={() => setPacking(null)} onPacked={finish} onFailed={reload} />}
    </>
  );
}
