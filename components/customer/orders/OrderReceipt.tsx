import OrderReceiptModal from "@/components/customer/OrderReceiptModal";
import { orderDate, orderState } from "@/lib/order-labels";
import type { CustomerOrder } from "@/services/customer/order.service";

export function OrderReceipt({ order, onClose }: { order: CustomerOrder; onClose: () => void }) {
  return (
    <OrderReceiptModal
      isOpen
      onClose={onClose}
      order={{
        id: order.reference,
        date: orderDate(order.createdAt),
        items: order.items.map((item, index) => ({ id: index, name: item.name, qty: item.quantity, price: item.price, vendorName: item.vendorName })),
        subtotal: order.total - order.deliveryFee - order.packaging + order.discount,
        packaging: order.packaging,
        discount: order.discount,
        deliveryFee: order.deliveryFee,
        total: order.total,
        deliveryAddress: order.address,
        paymentMethod: "Paystack",
        status: orderState(order.status).label,
      }}
    />
  );
}
