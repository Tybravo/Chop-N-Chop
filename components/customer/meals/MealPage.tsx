"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { WindowBar } from "@/components/customer/delivery/WindowBar";
import { AddToCart } from "@/components/customer/meals/AddToCart";
import { EmptyMenu } from "@/components/customer/meals/EmptyMenu";
import { FavoriteButton } from "@/components/customer/meals/FavoriteButton";
import { MealInfo } from "@/components/customer/meals/MealInfo";
import { ShareMeal } from "@/components/customer/meals/ShareMeal";
import { LoadState } from "@/components/rider/common/LoadState";
import { useSharedMeal } from "@/hooks/useSharedMeal";
import { windowLabel } from "@/lib/delivery-windows";
import { DROP_PARAM, mealLink } from "@/lib/meal-link";
import { useOrderContext } from "@/store/useOrderContext";

const TEXT_LINK = "inline-flex min-h-11 items-center text-[14px] font-bold text-[#FC6B31]";

/** Where a shared link leads. In the menu, meals open in MealDetailsModal under the same link. */
export function MealPage({ id }: { id: string }) {
  const router = useRouter();
  const dropId = useSearchParams().get(DROP_PARAM);
  const { meal, others, error, isLoading, reload } = useSharedMeal(id, dropId);
  const setDeliveryWindow = useOrderContext((state) => state.setDeliveryWindow);

  const change = (other: (typeof others)[number]) => {
    setDeliveryWindow(other.window.id);
    window.history.replaceState(null, "", mealLink(other.meal));
  };

  return (
    <div className="min-h-screen bg-white pb-32 pt-[76px] dark:bg-zinc-950">
      <header className="fixed inset-x-0 top-0 z-40 bg-white/80 px-4 py-4 backdrop-blur-md dark:bg-zinc-950/80">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <button type="button" onClick={() => (window.history.length > 2 ? router.back() : router.push("/customer/explore"))} aria-label="Go back" className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-50 text-gray-900 transition-colors hover:bg-gray-100 dark:bg-zinc-900 dark:text-white dark:hover:bg-zinc-800">
            <ArrowLeft className="h-5 w-5" />
          </button>
          {meal && <div className="flex gap-2"><FavoriteButton meal={meal} /><ShareMeal meal={meal} /></div>}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 md:px-8">
        {meal ? (
          <div className="md:grid md:grid-cols-2 md:items-start md:gap-12 md:pt-6">
            <div className="relative mx-auto my-6 aspect-square w-full max-w-[280px] md:my-0 md:max-w-none">
              <div className="absolute inset-0 scale-90 rounded-full bg-[#FC6B31]/10 blur-3xl" />
              <Image src={meal.image} alt="" width={800} height={800} priority className="relative h-full w-full rounded-full object-cover drop-shadow-2xl" />
            </div>
            <div className="flex flex-col gap-6">
              <MealInfo meal={meal} title="h1" />
              {others.length > 0 && (
                <section aria-labelledby="other-times">
                  <h2 id="other-times" className="text-[15px] font-bold text-gray-900 dark:text-white">Also on sale for</h2>
                  <ul className="flex flex-wrap gap-x-5">
                    {others.map((other) => (
                      <li key={other.window.id}><button type="button" onClick={() => change(other)} className={TEXT_LINK}>{windowLabel(other.window)}</button></li>
                    ))}
                  </ul>
                </section>
              )}
              <div className="fixed inset-x-0 bottom-0 z-[100] border-t border-gray-100 bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] dark:border-zinc-800 dark:bg-zinc-950 md:static md:border-0 md:p-0">
                <AddToCart key={meal.id} meal={meal} onAdded={() => router.push("/customer/cart")} />
              </div>
              <Link href="/customer/explore" className={`self-start ${TEXT_LINK}`}>See full menu</Link>
            </div>
          </div>
        ) : isLoading || error ? <LoadState error={error} onRetry={reload} /> : (
          <div className="space-y-5 pt-6">
            <WindowBar />
            <EmptyMenu title="This meal isn't on sale right now" text="It may be back in a later drop, or for another area or time.">
              <Link href="/customer/explore" className={TEXT_LINK}>See what&apos;s on the menu</Link>
            </EmptyMenu>
          </div>
        )}
      </main>
    </div>
  );
}
