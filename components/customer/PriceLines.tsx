import { naira } from "@/lib/order-labels";

interface PriceLinesProps {
  food: number;
  packaging: number;
  discount?: number;
  deliveryLabel?: string;
  /** Undefined while no area is chosen. */
  delivery?: number;
  total: number;
}

/** What an order costs, from the meals to the total. */
export function PriceLines({ food, packaging, discount = 0, deliveryLabel = "Delivery", delivery, total }: PriceLinesProps) {
  const lines = [
    { label: "Meals", value: naira(food), isShown: true },
    { label: "Packaging", value: naira(packaging), isShown: packaging > 0 },
    { label: "Discount", value: `-${naira(discount)}`, isShown: discount > 0 },
    { label: deliveryLabel, value: delivery === undefined ? "Added at checkout" : naira(delivery), isShown: true },
  ];
  return (
    <dl className="space-y-2 text-[14px]">
      {lines.filter(({ isShown }) => isShown).map(({ label, value }) => (
        <div key={label} className="flex justify-between gap-4 text-gray-600 dark:text-gray-400">
          <dt>{label}</dt>
          <dd className={`font-semibold ${label === "Discount" ? "text-emerald-600" : "text-gray-900 dark:text-white"}`}>{value}</dd>
        </div>
      ))}
      <div className="flex items-center justify-between gap-4 border-t border-gray-200 pt-3 dark:border-zinc-800">
        <dt className="text-[16px] font-bold text-gray-900 dark:text-white">Total</dt>
        <dd className="text-[20px] font-black text-gray-900 dark:text-white">{naira(total)}</dd>
      </div>
    </dl>
  );
}
