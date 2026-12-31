"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Package } from "lucide-react";
import { OrderCard } from "@/components/customer/orders/OrderCard";
import { OrderReceipt } from "@/components/customer/orders/OrderReceipt";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useAction } from "@/hooks/useAction";
import { useLoad } from "@/hooks/useLoad";
import { customerSession } from "@/lib/api/customerApiClient";
import { orderState } from "@/lib/order-labels";
import { orderService, type CustomerOrder, type OrderPage } from "@/services/customer/order.service";

type Tab = "active" | "past";

const EMPTY: Record<Tab, { title: string; text: string }> = {
  active: { title: "No active drops", text: "You don't have any orders being delivered right now." },
  past: { title: "No past drops yet", text: "Your finished orders will appear here." },
};

const loadNewest = () => orderService.getOrders();

export default function DropsPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("active");
  const [older, setOlder] = useState<OrderPage[]>([]);
  const [receipt, setReceipt] = useState<CustomerOrder | null>(null);
  const { data, error, reload } = useLoad(loadNewest, LIVE_MS);
  const { busy, error: olderError, setError: setOlderError, run } = useAction();

  const pages = data ? [data, ...older] : [];
  // A new order moves the others down, so one can be on two pages
  const orders = [...new Map(pages.flatMap((page) => page.orders).map((order) => [order.id, order])).values()];
  const showOlder = () => run("older", async () => {
    const next = await orderService.getOrders(pages.length);
    setOlder([...older, next]);
  });

  const shown = orders.filter(({ status }) => Boolean(orderState(status).finished) === (tab === "past"));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 pb-32 pt-4 px-4 md:px-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <header className="flex items-center pt-2">
          <button
            type="button"
            onClick={() => (window.history.length > 2 ? router.back() : router.push("/customer/home"))}
            aria-label="Go back"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-100 bg-white text-gray-700 shadow-sm hover:bg-gray-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-gray-300 dark:hover:bg-zinc-800"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="flex-1 text-center text-lg font-extrabold text-gray-900 dark:text-white tracking-tight">Your Drops</h1>
          <div className="w-11" aria-hidden="true" />
        </header>

        <div className="flex bg-gray-200/50 dark:bg-zinc-900 rounded-full p-1 border border-gray-200 dark:border-zinc-800">
          {(["active", "past"] as const).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={tab === name}
              onClick={() => setTab(name)}
              className={`flex-1 py-2.5 text-sm font-bold rounded-full transition-all ${tab === name ? "bg-white dark:bg-zinc-800 text-gray-900 dark:text-white shadow-sm" : "text-gray-500 dark:text-gray-400"}`}
            >
              {name === "active" ? "Active Drops" : "Past Drops"}
            </button>
          ))}
        </div>

        {!data ? <LoadState error={error} onRetry={reload} /> : (
          <>
            <Notice text={error} />
            {shown.length === 0 && (
              <div className="flex flex-col items-center py-16 text-center">
                <div className="w-16 h-16 bg-gray-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-4">
                  <Package className="w-7 h-7 text-gray-400" />
                </div>
                <h2 className="text-[16px] font-bold text-gray-900 dark:text-white mb-1">{EMPTY[tab].title}</h2>
                <p className="text-[13px] text-gray-500 dark:text-gray-400">{EMPTY[tab].text}</p>
                {!customerSession.exists() && (
                  <p className="mt-5 text-[13px] text-gray-500 dark:text-gray-400">
                    Ordered with an account? <Link href="/customer/login" className="font-bold text-[#FC6B31]">Sign in</Link>
                  </p>
                )}
                {tab === "active" && <Link href="/customer/home" className="mt-5 text-[14px] font-bold text-[#FC6B31]">See today&apos;s meals</Link>}
              </div>
            )}
            <ul className="space-y-4">
              {shown.map((order) => <OrderCard key={order.id} order={order} onReceipt={() => setReceipt(order)} />)}
            </ul>
            <Notice text={olderError} onClose={() => setOlderError("")} />
            {pages[pages.length - 1].hasMore && <PrimaryButton variant="outline" className="w-full" isBusy={!!busy} onClick={showOlder}>Show older orders</PrimaryButton>}
          </>
        )}
      </div>
      {receipt && <OrderReceipt order={receipt} onClose={() => setReceipt(null)} />}
    </div>
  );
}
