import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { OrderAgain } from "@/components/customer/orders/OrderAgain";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { mealsLabel, naira, orderDate, orderState } from "@/lib/order-labels";
import type { CustomerOrder } from "@/services/customer/order.service";

export const trackingPath = (orderId: string) => `/customer/orders/${orderId}/tracking`;

export function OrderCard({ order, onReceipt }: { order: CustomerOrder; onReceipt: () => void }) {
  const state = orderState(order.status);
  const isPaid = state.step > 0 || order.status === "DELIVERY_FAILED";
  const button = "flex-1 flex items-center justify-center gap-1.5 min-h-[44px] px-2 rounded-xl text-[13px] font-bold transition-colors";
  const quiet = `${button} border border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-zinc-800`;
  const strong = `${button} bg-[#FC6B31] text-white hover:bg-orange-600 disabled:opacity-60`;
  return (
    <li className="bg-white dark:bg-zinc-900 p-4 rounded-[24px] border border-gray-100 dark:border-zinc-800 shadow-sm space-y-4">
      <div className="flex justify-between items-start gap-3">
        <div className="min-w-0">
          <h3 className="text-[15px] font-bold text-gray-900 dark:text-white truncate">{mealsLabel(order.items)}</h3>
          <p className="text-[12px] text-gray-500 dark:text-gray-400 mt-0.5">{order.reference} · {orderDate(order.createdAt)}</p>
        </div>
        <span className="shrink-0 text-[15px] font-extrabold text-gray-900 dark:text-white">{naira(order.total)}</span>
      </div>
      <StatusChip label={state.label} tone={state.tone} />
      <div className="flex gap-2">
        {isPaid && (
          <button type="button" onClick={onReceipt} className={quiet}>
            Receipt
          </button>
        )}
        <Link href={trackingPath(order.id)} className={state.finished ? quiet : strong}>
          {state.finished ? "Details" : "Track order"} <ChevronRight className="w-4 h-4" />
        </Link>
        {state.finished && <OrderAgain meals={order.items} className={strong} />}
      </div>
    </li>
  );
}
