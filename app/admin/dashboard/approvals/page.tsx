"use client";

import { MoneyApprovers } from "@/components/money/MoneyApprovers";
import { MoneyPage } from "@/components/money/MoneyPage";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { adminMoneyService } from "@/services/money.service";

export default function ApprovalsPage() {
  const { user } = useAdminAuth();
  return (
    <MoneyPage service={adminMoneyService}>
      {user?.role === "SUPER_ADMIN" && <MoneyApprovers />}
    </MoneyPage>
  );
}
