import { ORDER_STEPS, orderState } from "@/lib/order-labels";

/** Progress of an order from confirmed to delivered. */
export function OrderSteps({ status }: { status: string }) {
  const { step } = orderState(status);
  return (
    <ol className="flex w-full gap-1.5">
      {ORDER_STEPS.map((name, index) => {
        const isReached = index < step;
        const isCurrent = index === step - 1;
        return (
          <li key={name} aria-current={isCurrent ? "step" : undefined} className="flex-1 min-w-0">
            <span className={`block h-1.5 rounded-full ${isReached ? "bg-[#FC6B31]" : "bg-gray-200 dark:bg-zinc-700"}`} />
            <span className={`mt-2 block text-[11px] leading-tight ${isCurrent ? "font-bold text-gray-900 dark:text-white" : "font-medium text-gray-500 dark:text-gray-400"}`}>
              {name}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
