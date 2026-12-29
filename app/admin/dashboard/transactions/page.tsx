"use client";

import { CreditCard } from "lucide-react";
import { LiveTable, type Column } from "@/components/admin/LiveTable";
import { orderNumber } from "@/components/admin/order-columns";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { naira } from "@/lib/order-labels";
import { dayAndTime, type Tone } from "@/lib/rider-labels";
import { dashboardService } from "@/services/admin/dashboard.service";
import type { AdminPayment } from "@/types/admin";

const STATUS: Record<AdminPayment["status"], { label: string; tone: Tone }> = {
  SUCCESS: { label: "Paid", tone: "green" },
  PENDING: { label: "Waiting for payment", tone: "yellow" },
  FAILED: { label: "Failed", tone: "red" },
  REFUNDED: { label: "Refunded", tone: "gray" },
};
const METHODS: Record<string, string> = { CARD: "Card", BANK_TRANSFER: "Bank transfer", WALLET: "Wallet", USSD: "USSD", QR: "QR code" };

const COLUMNS: Column<AdminPayment>[] = [
  { header: "Reference", cell: ({ reference }) => <span className="font-mono text-xs">{reference}</span> },
  { header: "Order", cell: ({ orderId }) => <span className="font-mono text-xs">{orderNumber(orderId)}</span> },
  { header: "Customer", cell: ({ customerEmail }) => customerEmail ?? "-" },
  { header: "Amount", align: "right", cell: ({ amount }) => naira(amount) },
  { header: "Refunded", align: "right", cell: ({ refundedAmount }) => refundedAmount ? naira(refundedAmount) : "-" },
  { header: "Method", cell: ({ method }) => (method && METHODS[method]) ?? "-" },
  { header: "Status", cell: ({ status }) => <StatusChip {...STATUS[status]} /> },
  { header: "Date", cell: ({ createdAt }) => dayAndTime(createdAt) },
];

export default function TransactionsPage() {
  return <LiveTable title="Transactions" icon={CreditCard} noun="payments" load={dashboardService.getPayments} columns={COLUMNS} />;
}
