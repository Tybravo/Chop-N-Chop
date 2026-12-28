"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/Modal";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { NO_CONNECTION, useAction } from "@/hooks/useAction";
import { windowLabel } from "@/lib/delivery-windows";
import { naira } from "@/lib/order-labels";
import { findAgain, type OrderedMeal, type Reorder } from "@/services/customer/reorder.service";
import { useCartStore } from "@/store/useCartStore";
import { useOrderContext } from "@/store/useOrderContext";

/** Puts the meals of an earlier order in the cart, as far as they are on sale again. */
export function OrderAgain({ meals, className }: { meals: OrderedMeal[]; className: string }) {
  const router = useRouter();
  const [found, setFound] = useState<Reorder | null>(null);
  const { busy, error, setError, run } = useAction(NO_CONNECTION);
  const addMeals = useCartStore((state) => state.addMeals);
  const setDeliveryWindow = useOrderContext((state) => state.setDeliveryWindow);

  const add = ({ window, available }: Reorder) => {
    if (!window || !addMeals(available)) return;
    setDeliveryWindow(window.id);
    router.push("/customer/cart");
  };

  const title = found?.available.length ? "Order again" : "Not on sale right now";
  return (
    <>
      <button type="button" disabled={!!busy} onClick={() => run("find", async () => setFound(await findAgain(meals)))} className={className}>
        {busy ? "Looking..." : "Order again"}
      </button>
      {(found || error) && createPortal(
        <Modal isOpen onClose={() => { setFound(null); setError(""); }} title={error ? "Order again" : title}>
          <div className="space-y-5 text-[14px] text-gray-700 dark:text-gray-300">
            <Notice text={error} />
            {found?.window && (
              <>
                <p>For delivery <strong className="text-gray-900 dark:text-white">{windowLabel(found.window)}</strong>:</p>
                <ul className="space-y-1.5">
                  {found.available.map(({ meal, quantity }) => (
                    <li key={meal.id} className="flex justify-between gap-4">
                      <span><strong>{quantity} ×</strong> {meal.name}</span>
                      <span className="shrink-0 font-semibold">{naira(meal.price * quantity)}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {!!found?.missing.length && (
              <p>{found.available.length ? "You can't get everything this time: " : "We couldn't find these meals in any open drop: "}{found.missing.join(", ")}.</p>
            )}
            {found?.window
              ? <PrimaryButton className="w-full" onClick={() => add(found)}>Add to cart</PrimaryButton>
              : <PrimaryButton className="w-full" onClick={() => router.push("/customer/explore")}>See what&apos;s on sale</PrimaryButton>}
          </div>
        </Modal>,
        document.body,
      )}
    </>
  );
}
