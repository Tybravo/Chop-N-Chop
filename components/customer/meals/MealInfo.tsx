import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { WindowBar } from "@/components/customer/delivery/WindowBar";
import { MealRating } from "@/components/customer/meals/MealRating";
import type { MenuMeal } from "@/services/customer/menu.service";
import { useCartStore } from "@/store/useCartStore";

function Detail({ title, text }: { title: string; text?: string }) {
  if (!text) return null;
  return (
    <div>
      <dt className="mb-1 text-[15px] font-bold text-gray-900 dark:text-white">{title}</dt>
      <dd className="text-[14px] leading-relaxed text-gray-600 dark:text-gray-400">{text}</dd>
    </div>
  );
}

/** Everything about a meal, for its pop-up and its page. */
export function MealInfo({ meal, title: Title }: { meal: MenuMeal; title: "h1" | "h2" }) {
  const inCart = useCartStore((state) => state.items.find((item) => item.id === meal.id)?.quantity ?? 0);
  const stock = meal.soldOut ? "Sold out" : `${meal.remaining} left${inCart ? `, ${inCart} in your cart` : ""}`;

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <div className="flex items-start justify-between gap-4">
          <Title className="min-w-0 text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">{meal.name}</Title>
          <span className="shrink-0 pt-0.5 text-xl font-extrabold text-[#FC6B31]">₦{meal.price.toLocaleString()}</span>
        </div>
        {meal.vendorId
          ? <Link href={`/customer/vendor/${meal.vendorId}`} className="inline-flex min-h-8 items-center gap-0.5 text-[14px] font-bold text-[#FC6B31]">{meal.vendor} <ChevronRight className="h-4 w-4" /></Link>
          : <p className="text-[14px] font-bold text-gray-600 dark:text-gray-400">{meal.vendor}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <MealRating rating={meal.rating} count={meal.ratingCount} />
          <span className="text-[13px] font-semibold text-gray-600 dark:text-gray-400">{stock}</span>
        </div>
      </div>
      <WindowBar within={meal.orderable} />
      <dl className="space-y-5">
        <Detail title="Description" text={meal.description} />
        <Detail title="What's inside" text={meal.ingredients} />
        <Detail title="Serves" text={meal.servings ? `${meal.servings} ${meal.servings === 1 ? "person" : "people"}` : undefined} />
        <Detail title="Allergens" text={meal.allergens.join(", ")} />
        <Detail title="Packaging" text={meal.packagingFee > 0 ? `₦${meal.packagingFee.toLocaleString()} for each meal, added in your cart.` : undefined} />
      </dl>
    </div>
  );
}
