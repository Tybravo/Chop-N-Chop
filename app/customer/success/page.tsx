"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Clock, Copy, FileText, Mail, PackageCheck, UserPlus } from "lucide-react";
import OrderReceiptModal from "@/components/customer/OrderReceiptModal";
import { customerApiClient } from "@/lib/api/customerApiClient";
import { getPlacedOrder, toInternationalPhone, type PlacedOrder } from "@/services/customer/checkout.service";
import { lagosTime } from "@/services/customer/menu.service";

interface OrderProgress {
  reference: string;
  message: string;
  deliverFrom: string | null;
  deliverUntil: string | null;
}

async function loadProgress(order: PlacedOrder): Promise<OrderProgress> {
  const res = order.isGuest
    ? await customerApiClient.post<OrderProgress>("/api/v1/orders/guest/track", { orderId: order.orderId, phoneNumber: toInternationalPhone(order.phone) })
    : await customerApiClient.get<OrderProgress>(`/api/v1/orders/${order.orderId}/tracking`);
  return res.data;
}

const inLagos = (value: Date, options: Intl.DateTimeFormatOptions) => value.toLocaleString("en-NG", { timeZone: "Africa/Lagos", ...options });

function deliveryLabel({ deliverFrom, deliverUntil }: OrderProgress): string | null {
  if (!deliverFrom) return null;
  const time: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit", hour12: true };
  const from = lagosTime(deliverFrom);
  const start = `${inLagos(from, { weekday: "short", day: "numeric", month: "short" })}, ${inLagos(from, time)}`;
  return deliverUntil ? `${start} - ${inLagos(lagosTime(deliverUntil), time)}` : start;
}

function SuccessContent() {
  const router = useRouter();
  const reference = useSearchParams().get("reference");
  const [order] = useState(() => getPlacedOrder(reference));
  const [progress, setProgress] = useState<OrderProgress | null>(null);
  const [deliveryCode, setDeliveryCode] = useState<string | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!order) return;
    // The payment is already confirmed; without these details the page is still complete
    loadProgress(order).then(setProgress).catch((error) => console.error("Failed to load the order's progress", error));
    if (!order.isGuest) {
      customerApiClient.get(`/api/v1/orders/${order.orderId}`)
        .then((res) => setDeliveryCode(res.data?.pickupCode ?? null))
        .catch((error) => console.error("Failed to load the delivery code", error));
    }
  }, [order]);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const deliveryTime = progress && deliveryLabel(progress);

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-zinc-950 flex flex-col relative pb-12">
      <header className="px-4 py-5 flex items-center justify-between">
        <button onClick={() => router.push('/customer/home')} aria-label="Go to home" className="p-2 -ml-2 text-gray-900 dark:text-white rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="w-9" />
      </header>

      <div className="flex-1 flex flex-col items-center px-5 max-w-md mx-auto w-full pt-2 animate-in zoom-in-95 duration-500">
        <div className="relative w-24 h-24 mb-6">
          <div className="absolute inset-0 bg-emerald-500/20 rounded-full animate-ping" />
          <div className="relative w-full h-full bg-emerald-500 rounded-full flex items-center justify-center shadow-xl shadow-emerald-500/30">
            <PackageCheck className="w-12 h-12 text-white" strokeWidth={1.5} />
          </div>
        </div>

        <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white mb-2 tracking-tight text-center">
          Order Confirmed!
        </h1>
        <p className="text-center text-[14px] text-gray-500 mb-8 leading-relaxed max-w-[300px]">
          We&apos;ve received your payment{progress ? ` for order ${progress.reference}` : ""}.
        </p>

        <div className="w-full bg-white dark:bg-zinc-900 rounded-[24px] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-gray-100 dark:border-zinc-800 text-center relative overflow-hidden mb-4">
          <div className="absolute top-0 left-0 w-full h-1 bg-[#FC6B31]" />
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">Your Delivery Code</p>
          {deliveryCode ? (
            <div className="flex items-center justify-center gap-3 mb-4">
              <h2 className="text-4xl font-black tracking-[0.2em] text-gray-900 dark:text-white font-mono ml-2">{deliveryCode}</h2>
              <button onClick={() => handleCopy(deliveryCode)} aria-label="Copy delivery code" className="p-2.5 bg-gray-50 dark:bg-zinc-800 rounded-xl text-gray-500 hover:text-[#FC6B31] transition-colors">
                {copied ? <Check className="w-5 h-5 text-emerald-500" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>
          ) : (
            <p className="flex items-center justify-center gap-2 text-[13px] text-gray-700 dark:text-gray-300 mb-4">
              <Mail className="w-4 h-4 shrink-0 text-gray-400" />
              {order?.email ? `It's in the email we send to ${order.email}.` : "It's in your confirmation email."}
            </p>
          )}
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-amber-600 dark:text-amber-500 bg-amber-50 dark:bg-amber-500/10 py-2 px-4 rounded-full w-fit mx-auto">
            <PackageCheck className="w-3.5 h-3.5 shrink-0" />
            <span>Give this code to the rider upon delivery</span>
          </div>
        </div>

        {deliveryTime && (
          <div className="w-full bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 shadow-[0_2px_12px_rgba(0,0,0,0.03)] rounded-[20px] p-4 mb-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-500/10 rounded-full flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6 text-emerald-500" />
            </div>
            <div className="text-left flex-1">
              <p className="text-[11px] text-gray-500 font-bold mb-0.5 uppercase tracking-wider">Expected Delivery</p>
              <p className="font-extrabold text-[14px] text-gray-900 dark:text-white tracking-tight">{deliveryTime}</p>
            </div>
          </div>
        )}

        {order?.isGuest && (
          <div className="w-full bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-[24px] p-6 mb-4 shadow-[0_2px_12px_rgba(0,0,0,0.03)] text-center">
            <div className="w-12 h-12 bg-orange-50 dark:bg-orange-500/10 rounded-2xl flex items-center justify-center mb-4 mx-auto">
              <UserPlus className="w-6 h-6 text-[#FC6B31]" />
            </div>
            <h3 className="text-[17px] font-bold text-gray-900 dark:text-white mb-2 leading-tight">Check out faster next time</h3>
            <p className="text-[12px] text-gray-500 dark:text-gray-400 mb-6 leading-relaxed">
              Create an account with {order.email} to keep your details and orders in one place.
            </p>
            <Link href="/customer/signup" className="w-full bg-[#FC6B31] text-white py-4 rounded-[16px] font-bold text-[15px] flex items-center justify-center gap-2 hover:bg-orange-600 transition-colors">
              Create Account <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {order && (
          <button
            onClick={() => setIsReceiptOpen(true)}
            className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 text-gray-900 dark:text-white py-4 rounded-[16px] font-bold text-[15px] flex justify-center items-center gap-2 hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
          >
            <FileText className="w-4 h-4 text-gray-500" /> View E-Receipt
          </button>
        )}
      </div>

      {order && (
        <OrderReceiptModal
          isOpen={isReceiptOpen}
          onClose={() => setIsReceiptOpen(false)}
          order={{
            id: progress?.reference ?? order.orderId,
            date: inLagos(new Date(order.createdAt), { dateStyle: "medium", timeStyle: "short" }),
            items: order.items.map((item, index) => ({ id: index, name: item.name, qty: item.quantity, price: item.price })),
            subtotal: order.subtotal - order.discount,
            deliveryFee: order.deliveryFee,
            total: order.total,
            deliveryAddress: order.address,
            paymentMethod: "Paystack",
            status: progress?.message ?? "Paid",
          }}
        />
      )}
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50/50 dark:bg-zinc-950" />}>
      <SuccessContent />
    </Suspense>
  );
}
