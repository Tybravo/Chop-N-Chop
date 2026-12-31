"use client";

import { Banknote, Clock, Package, Soup, type LucideIcon } from "lucide-react";
import { useDeliveryWindows } from "@/hooks/useDeliveryWindows";
import { nextOpening, orderingNote, windowLabel } from "@/lib/delivery-windows";
import { naira } from "@/lib/rider-labels";

const MEALS_NAMED = 2;

function Fact({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <div className="flex w-full flex-col items-center gap-2 text-center md:w-auto md:flex-row md:gap-4 md:text-left">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FF6633]/10 text-[#FF6633] md:h-12 md:w-12">
        <Icon className="h-5 w-5 md:h-6 md:w-6" strokeWidth={1.5} aria-hidden="true" />
      </div>
      <div>
        <h3 className="mb-0.5 text-[14px] font-semibold leading-tight text-gray-900 md:text-[15px] dark:text-white">{title}</h3>
        <p className="text-[12px] text-[#555F66] md:text-[13px] dark:text-gray-400">{text}</p>
      </div>
    </div>
  );
}

/** The drop that customers can order from now, or when the next one opens. */
export function NextDrop() {
  const { windows, selected, error, isLoading } = useDeliveryWindows();
  if (isLoading) return <div className="h-[180px] animate-pulse rounded-[12px] bg-gray-100 md:h-12 dark:bg-gray-800" />;
  if (!selected) {
    const next = nextOpening(windows);
    return (
      <p className="text-center text-[14px] font-medium text-[#555F66] md:text-[15px] dark:text-gray-400">
        {error ? "We couldn't load the next drop. Please try again in a moment." : `No drop takes orders right now. ${next || "Please come back soon."}`}
      </p>
    );
  }

  const onSale = selected.drop.meals.filter((meal) => !meal.soldOut);
  const names = [...new Set(onSale.map((meal) => meal.name))];
  const more = names.length - MEALS_NAMED;
  const prices = onSale.map((meal) => meal.currentPrice);
  const [lowest, highest] = [Math.min(...prices), Math.max(...prices)];
  return (
    <div className="grid grid-cols-1 justify-between gap-6 sm:grid-cols-2 md:flex md:items-center md:gap-8">
      {names.length > 0 && <Fact icon={Soup} title="On the menu" text={names.slice(0, MEALS_NAMED).join(", ") + (more > 0 ? ` and ${more} more` : "")} />}
      <Fact icon={Clock} title="Order in time" text={orderingNote(selected)} />
      <Fact icon={Package} title="Delivery" text={windowLabel(selected)} />
      {onSale.length > 0 && <Fact icon={Banknote} title="Meal prices" text={lowest === highest ? naira(lowest) : `${naira(lowest)} to ${naira(highest)}`} />}
    </div>
  );
}
