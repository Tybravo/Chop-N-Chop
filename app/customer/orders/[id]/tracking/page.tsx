"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Bike, Clock, MapPin, PackageCheck } from "lucide-react";
import { Modal } from "@/components/Modal";
import { OrderSteps } from "@/components/customer/orders/OrderSteps";
import { RiderOnMap } from "@/components/customer/orders/RiderOnMap";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useAction } from "@/hooks/useAction";
import { useLoad } from "@/hooks/useLoad";
import { orderState } from "@/lib/order-labels";
import { dayAndTime, deliveryWindow } from "@/lib/rider-labels";
import { AccessNeededError, orderService, type OrderTracking } from "@/services/customer/order.service";

const CARD = "bg-white dark:bg-zinc-900 rounded-[24px] p-5 border border-gray-100 dark:border-zinc-800 shadow-sm";
const EVERY_MS = 30_000;
const ON_THE_WAY_EVERY_MS = 10_000;
const CODE_NEEDED = ["CONSOLIDATED", "RIDER_ASSIGNED", "OUT_FOR_DELIVERY", "RIDER_ARRIVED"];

function PhoneForm({ message, onSubmit }: { message: string; onSubmit: (phone: string) => void }) {
  const [phone, setPhone] = useState("");
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(phone); }} className={`${CARD} space-y-4`}>
      <label htmlFor="phone" className="block text-[14px] font-bold text-gray-900 dark:text-white">{message}</label>
      <input
        id="phone" type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0800 000 0000" autoComplete="tel"
        className="w-full bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-700 rounded-xl px-4 py-3.5 text-[14px] text-gray-900 dark:text-white focus:outline-none focus:border-[#FC6B31]"
      />
      <PrimaryButton type="submit" className="w-full">Track my order</PrimaryButton>
      <Link href="/customer/login" className="block text-center text-[13px] font-bold text-[#FC6B31]">I have an account</Link>
    </form>
  );
}

function Fact({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="w-5 h-5 mt-0.5 shrink-0 text-[#FC6B31]" />
      <div className="min-w-0">
        <p className="text-[12px] text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-[14px] font-bold text-gray-900 dark:text-white break-words">{value}</p>
      </div>
    </div>
  );
}

function Tracking({ order, onChanged }: { order: OrderTracking; onChanged: () => void }) {
  const [code, setCode] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const { busy, error, setError, run } = useAction();
  const state = orderState(order.stage);
  const isUnpaid = order.stage === "AWAITING_PAYMENT";
  const needsCode = CODE_NEEDED.includes(order.stage);

  useEffect(() => {
    if (!needsCode) return;
    // Without the code the page still says where to find it
    orderService.getDeliveryCode(order.orderId).then(setCode).catch(() => setCode(null));
  }, [order.orderId, needsCode]);

  const cancel = async () => {
    const isCancelled = await run("cancel", () => orderService.cancel(order.orderId));
    setIsCancelling(false);
    if (isCancelled) onChanged();
  };

  return (
    <>
      <section className={`${CARD} space-y-5`}>
        <div>
          <p className="text-[12px] text-gray-500 dark:text-gray-400">Order {order.reference}</p>
          <h2 className="text-[20px] font-extrabold text-gray-900 dark:text-white tracking-tight">{order.message}</h2>
        </div>
        {state.step > 0 && <OrderSteps status={order.stage} />}
        {isUnpaid && <Link href="/customer/checkout" className="flex items-center justify-center min-h-[48px] rounded-xl bg-[#FC6B31] text-white text-[14px] font-bold hover:bg-orange-600">Go to checkout</Link>}
      </section>

      {order.stage === "OUT_FOR_DELIVERY" && <section className={CARD}><RiderOnMap order={order} /></section>}

      {needsCode && (
        <section className={`${CARD} text-center space-y-1`}>
          <p className="text-[13px] text-gray-500 dark:text-gray-400">Give your rider this code at the door</p>
          {code
            ? <p className="font-mono text-[32px] font-black tracking-[0.2em] text-gray-900 dark:text-white">{code}</p>
            : <p className="text-[14px] font-bold text-gray-900 dark:text-white">It&apos;s in your confirmation email.</p>}
        </section>
      )}

      <section className={`${CARD} space-y-4`}>
        {!state.finished && !isUnpaid && <Fact icon={Clock} label="Delivery time" value={deliveryWindow(order)} />}
        {order.riderFirstName && <Fact icon={Bike} label="Your rider" value={order.riderFirstName} />}
        {order.deliveryAddress && <Fact icon={MapPin} label="Delivery address" value={order.deliveryAddress} />}
        <div className="flex items-start gap-3">
          <PackageCheck className="w-5 h-5 mt-0.5 shrink-0 text-[#FC6B31]" />
          <ul className="min-w-0 space-y-1 text-[14px] text-gray-900 dark:text-white">
            {order.items.map((item, index) => (
              <li key={index}>
                <span className="font-bold">{item.quantity} ×</span> {item.name}
                {item.refunded && <span className="block text-[12px] text-red-600 dark:text-red-400">Not available. You got your money back.</span>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Notice text={error} onClose={() => setError("")} />
      {order.canCancel && (
        <div className="text-center space-y-2">
          <PrimaryButton variant="outline" className="w-full" onClick={() => setIsCancelling(true)}>Cancel order</PrimaryButton>
          {order.cancelUntil && <p className="text-[12px] text-gray-500 dark:text-gray-400">Possible until {dayAndTime(order.cancelUntil)}</p>}
        </div>
      )}
      <Modal isOpen={isCancelling} onClose={() => setIsCancelling(false)} title="Cancel this order?">
        <p className="text-[14px] text-gray-600 dark:text-gray-300 mb-5">
          {isUnpaid ? "You haven't paid for it yet." : "You'll get your money back."}{" "}You can&apos;t undo this.
        </p>
        <div className="flex gap-3">
          <PrimaryButton variant="outline" className="flex-1" onClick={() => setIsCancelling(false)}>Keep order</PrimaryButton>
          <PrimaryButton className="flex-1" isBusy={!!busy} onClick={cancel}>Cancel order</PrimaryButton>
        </div>
      </Modal>
    </>
  );
}

export default function OrderTrackingPage() {
  const { id } = useParams<{ id: string }>();
  const [phone, setPhone] = useState<string>();
  const [everyMs, setEveryMs] = useState(EVERY_MS);
  // Kept as data, because it asks for something else than trying again
  const load = useCallback(async () => {
    try {
      const order = await orderService.getTracking(id, phone);
      setEveryMs(order.stage === "OUT_FOR_DELIVERY" ? ON_THE_WAY_EVERY_MS : EVERY_MS);
      return { order, accessNeeded: "" };
    } catch (error) {
      if (error instanceof AccessNeededError) return { order: null, accessNeeded: error.message };
      throw error;
    }
  }, [id, phone]);
  const { data, error, reload } = useLoad(load, everyMs);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 pb-32 pt-4 px-4 md:px-8">
      <div className="max-w-xl mx-auto space-y-4">
        <header className="flex items-center pt-2 pb-2">
          <Link href="/customer/drops" aria-label="Your drops" className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-100 bg-white text-gray-700 shadow-sm hover:bg-gray-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-gray-300">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="flex-1 text-center text-lg font-extrabold text-gray-900 dark:text-white tracking-tight">Track Order</h1>
          <div className="w-11" aria-hidden="true" />
        </header>
        {data?.order ? (
          <>
            <Notice text={error} />
            <Tracking order={data.order} onChanged={reload} />
          </>
        ) : data ? (
          <PhoneForm message={data.accessNeeded} onSubmit={setPhone} />
        ) : (
          <>
            <LoadState error={error} onRetry={reload} />
            {error && phone && <PrimaryButton variant="outline" className="w-full max-w-md mx-auto" onClick={() => setPhone(undefined)}>Use another number</PrimaryButton>}
          </>
        )}
      </div>
    </div>
  );
}
