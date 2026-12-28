"use client";

import { useState } from "react";
import { QuantityPicker } from "@/components/customer/meals/QuantityPicker";
import type { MenuMeal } from "@/services/customer/menu.service";
import { useCartStore } from "@/store/useCartStore";

/** Lets the customer add as many of a meal as are left. */
export function AddToCart({ meal, onAdded }: { meal: MenuMeal; onAdded: () => void }) {
  const [wanted, setWanted] = useState(1);
  const addMeals = useCartStore((state) => state.addMeals);
  const inCart = useCartStore((state) => state.items.find((item) => item.id === meal.id)?.quantity ?? 0);
  const most = meal.soldOut ? 0 : Math.max(0, meal.remaining - inCart);
  const quantity = Math.min(wanted, most);

  return (
    <div className="flex items-center gap-3">
      {most > 0 && <QuantityPicker name={meal.name} quantity={quantity} most={most} onChange={setWanted} />}
      <button
        type="button"
        onClick={() => { if (addMeals([{ meal, quantity }])) onAdded(); }}
        disabled={most === 0}
        className="flex h-[52px] flex-1 items-center justify-center gap-3 rounded-full bg-[#FC6B31] px-5 font-bold text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {meal.soldOut ? "Sold out" : most === 0 ? "You have all that's left" : <><span>Add to cart</span><span>₦{(meal.price * quantity).toLocaleString()}</span></>}
      </button>
    </div>
  );
}
