"use client";

import Image from "next/image";
import { X } from "lucide-react";
import { AddToCart } from "@/components/customer/meals/AddToCart";
import { FavoriteButton } from "@/components/customer/meals/FavoriteButton";
import { MealInfo } from "@/components/customer/meals/MealInfo";
import { ShareMeal } from "@/components/customer/meals/ShareMeal";
import type { MenuMeal } from "@/services/customer/menu.service";

export default function MealDetailsModal({ meal, onClose }: { meal: MenuMeal; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[120] flex flex-col justify-end">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={meal.name} className="relative z-10 mx-auto flex h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-t-[2.5rem] bg-white shadow-2xl animate-in slide-in-from-bottom-[100%] duration-300 dark:bg-zinc-950">
        <div className="absolute inset-x-5 top-5 z-10 flex justify-between">
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-gray-900 shadow-sm dark:bg-zinc-900/90 dark:text-white">
            <X className="h-5 w-5" />
          </button>
          <div className="flex gap-2">
            <FavoriteButton meal={meal} />
            <ShareMeal meal={meal} />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto no-scrollbar">
          <Image src={meal.image} alt="" width={800} height={260} className="h-[240px] w-full rounded-b-[2rem] bg-gray-100 object-cover dark:bg-zinc-900" />
          <div className="p-6"><MealInfo meal={meal} title="h2" /></div>
        </div>
        <div className="border-t border-gray-100 p-4 dark:border-zinc-800"><AddToCart meal={meal} onAdded={onClose} /></div>
      </div>
    </div>
  );
}
