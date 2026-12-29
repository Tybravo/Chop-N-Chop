"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { useAction } from "@/hooks/useAction";
import { mealName, shortDay, shortMoment } from "@/lib/drop-times";
import type { Tone } from "@/lib/rider-labels";
import { vendorDropService, type VendorDrop, type VendorDropMeal } from "@/services/vendor/drop.service";
import type { VendorDish } from "@/types/vendor";

const FIELD = "mt-1 block w-full p-2.5 bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#FC6B31] dark:text-white";

const STATUS: Record<string, { label: string; tone: Tone }> = {
  OPEN: { label: "Active", tone: "green" },
  CLOSED: { label: "Orders closed", tone: "gray" },
  SUSPENDED: { label: "Deactivated", tone: "yellow" },
};

interface DropCardProps {
  drop: VendorDrop;
  dishes: VendorDish[];
  onSaved: (message: string) => Promise<void>;
}

export function DropCard({ drop, dishes, onSaved }: DropCardProps) {
  const { busy, error, setError, run } = useAction();
  const { label, tone } = STATUS[drop.status] ?? { label: drop.status, tone: "gray" };
  const title = `${mealName(drop.category)}, ${shortDay(drop.deliveryDate)}`;
  const sold = drop.meals.reduce((sum, meal) => sum + meal.soldQty, 0);
  const moments = [["Orders open", drop.ordersOpenAt], ["Orders close", drop.ordersCloseAt], ["Be at the hub by", drop.vendorsArriveBy]];

  const save = async (name: string, action: () => Promise<void>, message: string) => {
    const isSaved = await run(name, action);
    if (isSaved) await onSaved(message);
    return isSaved;
  };

  return (
    <section aria-label={title} className="admin-card p-4 sm:p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h2>
        <StatusChip label={label} tone={tone} />
      </div>
      <dl className="space-y-1 text-sm">
        {moments.map(([name, moment]) => moment && (
          <div key={name} className="flex gap-3">
            <dt className="w-32 shrink-0 text-gray-500 dark:text-gray-400">{name}</dt>
            <dd className="font-medium text-gray-900 dark:text-white">{shortMoment(moment)}</dd>
          </div>
        ))}
      </dl>
      {drop.status === "SUSPENDED" && (
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Customers can&apos;t order from this drop now.{sold > 0 && ` Please still cook the ${sold} already sold.`}
        </p>
      )}

      {drop.meals.length > 0 && (
        <ul className="divide-y divide-gray-100 dark:divide-gray-800 border-y border-gray-100 dark:border-gray-800">
          {drop.meals.map((meal) => (
            <MealRow
              key={meal.id}
              meal={meal}
              canChange={drop.acceptsMeals}
              isBusy={busy === meal.id}
              onChange={(quantity) => save(meal.id, () => vendorDropService.changeQuantity(meal.id, quantity), `${meal.dishName}: ${quantity} on sale.`)}
            />
          ))}
        </ul>
      )}
      {drop.meals.length === 0 && !drop.acceptsMeals && <p className="text-sm text-gray-500 dark:text-gray-400">You have no meals in this drop.</p>}

      <Notice text={error} onClose={() => setError("")} />
      {drop.acceptsMeals && (
        <AddMeal
          dishes={dishes.filter((dish) => !drop.meals.some((meal) => meal.dishId === dish.id))}
          hasMeals={dishes.length > 0}
          isBusy={busy === "add"}
          onAdd={(dish, quantity) => save("add", () => vendorDropService.addMeal(drop.dropMenuId, dish.id, quantity), `${dish.name} is on sale for ${title}.`)}
        />
      )}
    </section>
  );
}

function MealRow({ meal, canChange, isBusy, onChange }: { meal: VendorDropMeal; canChange: boolean; isBusy: boolean; onChange: (quantity: number) => Promise<boolean> }) {
  /** What the vendor is typing, or null. */
  const [typed, setTyped] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await onChange(Number(typed))) setTyped(null);
  };

  return (
    <li className="py-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
      <div>
        <p className="font-semibold text-gray-900 dark:text-white">{meal.dishName}</p>
        <p className="text-gray-500 dark:text-gray-400">{meal.soldQty} of {meal.hardCapQty} sold</p>
      </div>
      {canChange && typed === null && (
        <button type="button" onClick={() => setTyped(String(meal.hardCapQty))} className="min-h-[44px] px-2 font-semibold text-[#c9480f] dark:text-orange-400 hover:underline">Change quantity</button>
      )}
      {canChange && typed !== null && (
        <form onSubmit={submit} className="flex items-end gap-2">
          <label className="w-24 text-xs text-gray-500 dark:text-gray-400">Quantity
            <input type="number" required min={Math.max(1, meal.soldQty)} value={typed} onChange={(e) => setTyped(e.target.value)} className={FIELD} />
          </label>
          <PrimaryButton type="submit" isBusy={isBusy}>Save</PrimaryButton>
          <PrimaryButton variant="outline" disabled={isBusy} onClick={() => setTyped(null)}>Cancel</PrimaryButton>
        </form>
      )}
    </li>
  );
}

interface AddMealProps {
  /** The ones that aren't in the drop yet. */
  dishes: VendorDish[];
  /** Whether the vendor has any meals at all. */
  hasMeals: boolean;
  isBusy: boolean;
  onAdd: (dish: VendorDish, quantity: number) => Promise<boolean>;
}

function AddMeal({ dishes, hasMeals, isBusy, onAdd }: AddMealProps) {
  const { email } = useParams<{ email: string }>();
  const [dishId, setDishId] = useState("");
  const [quantity, setQuantity] = useState("");

  if (!hasMeals) {
    return (
      <p className="text-sm text-gray-600 dark:text-gray-300">
        You have no meals yet. <Link href={`/vendor/${email}/meals/add`} className="font-semibold text-[#c9480f] dark:text-orange-400 underline underline-offset-2">Add your first meal</Link>
      </p>
    );
  }
  if (dishes.length === 0) return <p className="text-sm text-gray-500 dark:text-gray-400">All your meals are in this drop.</p>;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const dish = dishes.find(({ id }) => id === dishId);
    if (!dish || !(await onAdd(dish, Number(quantity)))) return;
    setDishId("");
    setQuantity("");
  };

  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-3 text-xs text-gray-500 dark:text-gray-400">
      <label className="flex-1 min-w-[180px]">Meal
        <select required value={dishId} onChange={(e) => setDishId(e.target.value)} className={FIELD}>
          <option value="">Choose a meal</option>
          {dishes.map((dish) => <option key={dish.id} value={dish.id}>{dish.name} (₦{dish.fixedPrice.toLocaleString()})</option>)}
        </select>
      </label>
      <label className="w-28">How many
        <input type="number" required min={1} placeholder="e.g. 50" value={quantity} onChange={(e) => setQuantity(e.target.value)} className={FIELD} />
      </label>
      <PrimaryButton type="submit" isBusy={isBusy}>Put on sale</PrimaryButton>
    </form>
  );
}
