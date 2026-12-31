"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShoppingBag, Trash2 } from "lucide-react";
import { WindowBar } from "@/components/customer/delivery/WindowBar";
import { QuantityPicker } from "@/components/customer/meals/QuantityPicker";
import { PriceLines } from "@/components/customer/PriceLines";
import { VendorGroups } from "@/components/customer/VendorGroups";
import { useDeliveryWindows } from "@/hooks/useDeliveryWindows";
import { mealsOf } from "@/services/customer/menu.service";
import { foodTotal, orderableOf, packagingTotal, useCartStore, type CartItem } from "@/store/useCartStore";
import { useOrderContext } from "@/store/useOrderContext";

function CartLine({ item }: { item: CartItem }) {
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const most = item.remaining ?? Infinity;
  return (
    <li className="flex items-center gap-3 rounded-[20px] border border-gray-100 bg-white p-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <Image src={item.imageUrl || "/hero-food-illustration.png"} alt="" width={64} height={64} className="h-16 w-16 shrink-0 rounded-[14px] bg-gray-100 object-cover dark:bg-zinc-800" />
      <div className="min-w-0 flex-1">
        <h4 className="line-clamp-2 text-[14px] font-bold leading-tight text-gray-900 dark:text-white">{item.name}</h4>
        <p className="mt-1 text-[14px] font-extrabold text-gray-900 dark:text-white">₦{(item.price * item.quantity).toLocaleString()}</p>
        {/* Only a warning: these may be the ones that the customer's own unpaid order still holds, which the backend knows */}
        {item.quantity > most && (
          <p role="alert" className="text-[12px] font-semibold text-red-600 dark:text-red-400">{most > 0 ? `Only ${most} left. Please choose fewer.` : "Sold out. Please remove it."}</p>
        )}
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <QuantityPicker name={item.name} quantity={item.quantity} most={most} onChange={(quantity) => updateQuantity(item.id, quantity)} />
        <button type="button" onClick={() => removeItem(item.id)} aria-label={`Remove ${item.name}`} className="flex min-h-8 items-center gap-1 px-2 text-[12px] font-semibold text-gray-500 hover:text-red-600 dark:text-gray-400">
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Remove
        </button>
      </div>
    </li>
  );
}

export default function CartPage() {
  const router = useRouter();
  const { items, refreshMeals } = useCartStore();
  const deliveryFee = useOrderContext((state) => state.resolvedZone?.deliveryFee);
  const orderable = orderableOf(items);
  const { windows } = useDeliveryWindows(orderable);

  // Others may have ordered these meals since they were added
  useEffect(() => refreshMeals(windows.flatMap(({ drop }) => mealsOf(drop))), [windows, refreshMeals]);

  const food = foodTotal(items);
  const packaging = packagingTotal(items);

  return (
    <div className="min-h-screen bg-gray-50/50 pb-80 dark:bg-zinc-950">
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-gray-100 bg-white/90 px-4 py-4 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/90">
        <button type="button" onClick={() => (window.history.length > 2 ? router.back() : router.push("/customer/home"))} aria-label="Go back" className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-100 bg-white text-gray-700 shadow-sm hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FC6B31] dark:border-zinc-800 dark:bg-zinc-900 dark:text-gray-300">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-[17px] font-bold text-gray-900 dark:text-white">Your Cart</h1>
        <div className="w-11" aria-hidden="true" />
      </header>

      <main className="mx-auto max-w-3xl space-y-6 px-4 pt-5 md:px-8">
        {items.length === 0 ? (
          <div className="flex flex-col items-center rounded-[24px] border border-gray-100 bg-white px-4 py-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <ShoppingBag className="mb-3 h-8 w-8 text-gray-300 dark:text-zinc-600" aria-hidden="true" />
            <h2 className="text-[16px] font-bold text-gray-900 dark:text-white">Your cart is empty</h2>
            <Link href="/customer/explore" className="mt-3 inline-flex min-h-11 items-center text-[14px] font-bold text-[#FC6B31]">Browse meals</Link>
          </div>
        ) : (
          <>
            <WindowBar within={orderable} />
            <VendorGroups items={items} vendorOf={(item) => item.vendor}>
              {(item) => <CartLine key={item.id} item={item} />}
            </VendorGroups>
          </>
        )}
      </main>

      {items.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-[100] rounded-t-[24px] border-t border-gray-100 bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(0,0,0,0.04)] dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto max-w-3xl space-y-4">
            <PriceLines food={food} packaging={packaging} delivery={deliveryFee} total={food + packaging + (deliveryFee ?? 0)} />
            <button
              type="button"
              onClick={() => router.push("/customer/checkout")}
              className="flex h-14 w-full items-center justify-center rounded-[18px] bg-[#FC6B31] text-[16px] font-bold text-white shadow-lg shadow-orange-500/20 transition-colors hover:bg-orange-600"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
