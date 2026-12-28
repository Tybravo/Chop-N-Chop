"use client";

import { MoneyPage } from "@/components/money/MoneyPage";
import { useHubAuth } from "@/context/HubAuthContext";
import { hubMoneyService } from "@/services/money.service";

export default function HubRefundsPage() {
  const { work } = useHubAuth();
  return work?.hub && <MoneyPage service={hubMoneyService} hubId={work.hub.id} />;
}
