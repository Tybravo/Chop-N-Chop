import { StatusChip } from "@/components/rider/common/StatusChip";
import type { Column } from "@/components/admin/LiveTable";
import { mealsLabel, naira, orderState } from "@/lib/order-labels";
import { dayAndTime } from "@/lib/rider-labels";
import { shortDay } from "@/lib/drop-times";
import type { AdminOrder } from "@/types/admin";

/** The short number that customers and riders see as well. */
export const orderNumber = (id: string) => `#${id.slice(0, 8).toUpperCase()}`;

export const ORDER_COLUMNS: Column<AdminOrder>[] = [
  { header: "Order", cell: (order) => <span className="font-mono text-xs">{orderNumber(order.id)}</span> },
  { header: "Customer", cell: (order) => order.customerName },
  { header: "Meals", cell: (order) => mealsLabel(order.items) },
  { header: "Quantity", align: "center", cell: (order) => order.items.reduce((sum, item) => sum + item.quantity, 0) },
  { header: "Total", align: "right", cell: (order) => naira(order.totalAmount) },
  { header: "Status", cell: (order) => { const { label, tone } = orderState(order.status); return <StatusChip label={label} tone={tone} />; } },
  { header: "Delivery day", cell: (order) => order.deliveryDate ? shortDay(order.deliveryDate) : "-" },
  { header: "Address", cell: (order) => <span className="block max-w-[260px] truncate" title={order.deliveryAddress ?? undefined}>{order.deliveryAddress ?? "Pickup"}</span> },
  { header: "Ordered", cell: (order) => dayAndTime(order.createdAt) },
];
