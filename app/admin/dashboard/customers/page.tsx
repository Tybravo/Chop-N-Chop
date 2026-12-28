"use client";

import { Users } from "lucide-react";
import { LiveTable, type Column } from "@/components/admin/LiveTable";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { dayAndTime, type Tone } from "@/lib/rider-labels";
import { dashboardService } from "@/services/admin/dashboard.service";
import type { AdminCustomer } from "@/types/admin";

const STATUS: Record<string, { label: string; tone: Tone }> = {
  ACTIVE: { label: "Active", tone: "green" },
  PENDING_VERIFICATION: { label: "Email not confirmed", tone: "yellow" },
  SUSPENDED: { label: "Suspended", tone: "red" },
  GUEST: { label: "Guest", tone: "gray" },
};

const COLUMNS: Column<AdminCustomer>[] = [
  { header: "Name", cell: ({ firstName, lastName }) => [firstName, lastName].filter(Boolean).join(" ") || "-" },
  { header: "Email", cell: ({ email }) => email ?? "-" },
  { header: "Phone", cell: ({ phone }) => phone ?? "-" },
  { header: "Paid orders", align: "center", cell: ({ paidOrders }) => paidOrders },
  { header: "Status", cell: ({ status }) => <StatusChip {...(STATUS[status] ?? { label: "Inactive", tone: "gray" })} /> },
  { header: "Joined", cell: ({ joinedAt }) => joinedAt ? dayAndTime(joinedAt) : "-" },
];

export default function CustomersPage() {
  return <LiveTable title="Customers" icon={Users} noun="customers" load={dashboardService.getCustomers} columns={COLUMNS} />;
}
