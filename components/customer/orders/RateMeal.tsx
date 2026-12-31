"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { useAction } from "@/hooks/useAction";
import { orderService } from "@/services/customer/order.service";

interface RateMealProps {
  orderId: string;
  itemId: string;
  name: string;
  stars: number | null;
}

/** Stars for a delivered meal. Tapping others changes the rating. */
export function RateMeal({ orderId, itemId, name, stars }: RateMealProps) {
  const [chosen, setChosen] = useState(stars ?? 0);
  const { busy, error, run } = useAction();

  const rate = async (count: number) => {
    const before = chosen;
    setChosen(count);
    if (!await run("rate", () => orderService.rate(orderId, itemId, count))) setChosen(before);
  };

  return (
    <div>
      <div role="group" aria-label={`Rate ${name}`} className="-ml-2 flex items-center">
        {[1, 2, 3, 4, 5].map((count) => (
          <button key={count} type="button" disabled={!!busy} aria-pressed={count === chosen} aria-label={`${count} ${count === 1 ? "star" : "stars"}`} onClick={() => rate(count)} className="flex h-11 w-10 items-center justify-center">
            <Star className={`h-6 w-6 ${count <= chosen ? "fill-amber-400 text-amber-400" : "text-gray-300 dark:text-zinc-600"}`} />
          </button>
        ))}
        <span role="status" className="ml-2 text-[12px] text-gray-500 dark:text-gray-400">{chosen ? "Thank you!" : "How was it?"}</span>
      </div>
      {error && <p role="alert" className="text-[12px] font-medium text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
