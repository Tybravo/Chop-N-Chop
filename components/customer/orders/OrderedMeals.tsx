import { RateMeal } from "@/components/customer/orders/RateMeal";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { VendorGroups } from "@/components/customer/VendorGroups";
import type { Tone } from "@/lib/rider-labels";
import type { OrderTracking } from "@/services/customer/order.service";

type Item = OrderTracking["items"][number];

/** How far one vendor is. Nothing once the whole order is packed, because the steps above say it all from there. */
function progressOf(stage: string, items: Item[]): { label: string; tone: Tone } | null {
  if (!["CONFIRMED", "PREPARING", "COLLECTING"].includes(stage)) return null;
  const expected = items.filter((item) => !item.refunded && typeof item.atHub === "boolean");
  if (expected.length === 0) return null;
  const arrived = expected.filter((item) => item.atHub).length;
  if (arrived === expected.length) return { label: "At our hub", tone: "green" };
  if (arrived > 0) return { label: `${arrived} of ${expected.length} at our hub`, tone: "blue" };
  return stage === "CONFIRMED" ? { label: "Confirmed", tone: "gray" } : { label: "Being prepared", tone: "blue" };
}

/** The meals of an order by vendor, with how far each vendor is, and stars once they're delivered. */
export function OrderedMeals({ order }: { order: OrderTracking }) {
  return (
    <VendorGroups
      items={order.items}
      vendorOf={(item) => item.vendorName}
      noteOf={(items) => {
        const progress = progressOf(order.stage, items);
        return progress && <StatusChip {...progress} />;
      }}
    >
      {(item) => (
        <li key={item.id ?? item.name} className="text-[14px] text-gray-900 dark:text-white">
          <span className="font-bold">{item.quantity} ×</span> {item.name}
          {item.refunded && <span className="block text-[12px] text-red-600 dark:text-red-400">Not available. You got your money back.</span>}
          {item.id && item.canRate && <RateMeal orderId={order.orderId} itemId={item.id} name={item.name} stars={item.stars ?? null} />}
        </li>
      )}
    </VendorGroups>
  );
}
