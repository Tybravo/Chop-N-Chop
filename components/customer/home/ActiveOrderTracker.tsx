"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import Link from "next/link";
import { Bike, ChevronRight } from "lucide-react";
import { trackingPath } from "@/components/customer/orders/OrderCard";
import { OrderSteps } from "@/components/customer/orders/OrderSteps";
import { useLoad } from "@/hooks/useLoad";
import { deliveryWindow } from "@/lib/rider-labels";
import { orderService } from "@/services/customer/order.service";

/** The order the customer is waiting for. Shows nothing when there is none, or when it can't be loaded. */
export default function ActiveOrderTracker() {
  const { data: order } = useLoad(orderService.getActive, LIVE_MS);
  if (!order) return null;

  return (
    <Link href={trackingPath(order.orderId)} className="block rounded-[24px] border border-gray-200 bg-white p-5 shadow-lg dark:border-zinc-700 dark:bg-[#18181B] dark:shadow-none">
      <div className="mb-5 flex items-center gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-[#FC6B31] dark:bg-orange-500/10">
          <Bike className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[16px] font-black tracking-tight text-gray-900 dark:text-white">{order.message}</h3>
          <p className="truncate text-[12px] font-medium text-gray-600 dark:text-gray-300">{deliveryWindow(order)}</p>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-gray-400" aria-hidden="true" />
      </div>
      <OrderSteps status={order.stage} />
    </Link>
  );
}
