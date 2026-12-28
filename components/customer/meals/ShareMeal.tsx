"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { mealLink } from "@/lib/meal-link";
import type { MenuMeal } from "@/services/customer/menu.service";

const COPIED_FOR_MS = 2_500;

/** Opens the phone's own share menu, or copies the link where there is none. */
export function ShareMeal({ meal }: { meal: MenuMeal }) {
  const [isCopied, setIsCopied] = useState(false);

  const share = async () => {
    const url = window.location.origin + mealLink(meal);
    if (navigator.share) {
      // Fails when the customer closes the share menu, which is fine
      await navigator.share({ title: meal.name, text: `${meal.name} from ${meal.vendor}`, url }).catch(() => undefined);
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), COPIED_FOR_MS);
    } catch {
      window.prompt("Copy this link to share the meal:", url);
    }
  };

  return (
    <button
      type="button"
      onClick={share}
      aria-label={`Share ${meal.name}`}
      className="flex h-11 min-w-11 items-center justify-center rounded-full bg-white/90 px-3 text-[13px] font-bold text-gray-900 shadow-sm transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FC6B31] dark:bg-zinc-900/90 dark:text-white dark:hover:bg-zinc-900"
    >
      {isCopied ? <Check className="h-5 w-5 text-green-600" aria-hidden="true" /> : <Share2 className="h-5 w-5" aria-hidden="true" />}
      <span role="status" className="not-empty:ml-1.5">{isCopied && "Link copied"}</span>
    </button>
  );
}
